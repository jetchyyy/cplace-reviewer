import { formatPhp } from '../../lib/plan';
import { PROMO_CODE_RE, type Plan, type PromoCode, type OfferPlace, type PromoCodeInput, type PromoKind } from '../../shared/billing';

export type PromoStatus = 'active' | 'scheduled' | 'expired' | 'used_up' | 'off';
export type PromoFilter = 'all' | 'active' | 'ended' | 'off';

export interface PromoFormDraft {
  code: string;
  kind: PromoKind;
  value: string;
  allPlans: boolean;
  planIds: string[];
  maxUses: string;
  perUserLimit: string;
  startsAt: string;
  endsAt: string;
  active: boolean;
  note: string;
  /** '' = no banner. */
  banner: OfferPlace | '';
  bannerText: string;
}

export interface PromoDiscountPreview {
  planId: string;
  planName: string;
  originalPhp: number;
  discountPhp: number;
  finalPhp: number;
}

/** Unambiguous characters (no 0/O or 1/I/L) for readable generated codes. */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** Compute a promo code's current lifecycle status at `now` (ms since epoch). */
export function getPromoStatus(
  promo: Pick<PromoCode, 'active' | 'startsAt' | 'endsAt' | 'uses' | 'maxUses'>,
  now: number = Date.now(),
): PromoStatus {
  if (!promo.active) return 'off';
  if (promo.endsAt && Date.parse(promo.endsAt) <= now) return 'expired';
  if (promo.maxUses !== null && promo.uses >= promo.maxUses) return 'used_up';
  if (promo.startsAt && Date.parse(promo.startsAt) > now) return 'scheduled';
  return 'active';
}

/** Whether a promo status belongs in the given filter tab. */
export function matchesPromoFilter(status: PromoStatus, filter: PromoFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'active') return status === 'active';
  if (filter === 'ended') return status === 'expired' || status === 'used_up';
  return status === 'off';
}

/**
 * Compute discounted price using the exact same rounding and clamping as
 * Postgres `quote_plan()`: percent rounds half-up to whole pesos, capped at pricePhp.
 */
export function computePromoDiscount(
  pricePhp: number,
  kind: PromoKind,
  value: number,
): { originalPhp: number; discountPhp: number; finalPhp: number } {
  const originalPhp = Math.max(0, Math.round(pricePhp));
  const safeVal = Number.isFinite(value) && value > 0 ? value : 0;
  const raw = kind === 'percent' ? Math.round((originalPhp * Math.min(safeVal, 100)) / 100) : Math.round(safeVal);
  const discountPhp = Math.min(Math.max(0, raw), originalPhp);
  return {
    originalPhp,
    discountPhp,
    finalPhp: originalPhp - discountPhp,
  };
}

/** Build live price previews for the paid plans targeted by a promo code. */
export function previewPromoPlans(
  plans: readonly Plan[],
  selectedPlanIds: readonly string[] | null,
  kind: PromoKind,
  value: number,
): PromoDiscountPreview[] {
  const allowed = selectedPlanIds ? new Set(selectedPlanIds) : null;
  return plans
    .filter((p) => p.kind === 'paid' && p.pricePhp !== null && (allowed === null || allowed.has(p.id)))
    .map((p) => {
      const calc = computePromoDiscount(p.pricePhp ?? 0, kind, value);
      return {
        planId: p.id,
        planName: p.name,
        ...calc,
      };
    });
}

/** Generate a readable random promo code like `CPA-7KQ2`. */
export function generatePromoCode(prefix = 'CPA', rng?: () => number): string {
  const cleanPrefix = prefix
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
  const chars: string[] = [];
  if (rng) {
    for (let i = 0; i < 4; i++) {
      const idx = Math.floor(Math.min(0.999999999, Math.max(0, rng())) * CODE_ALPHABET.length);
      chars.push(CODE_ALPHABET[idx]);
    }
  } else if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(4);
    crypto.getRandomValues(buf);
    for (let i = 0; i < 4; i++) {
      chars.push(CODE_ALPHABET[buf[i] % CODE_ALPHABET.length]);
    }
  } else {
    for (let i = 0; i < 4; i++) {
      chars.push(CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]);
    }
  }
  return cleanPrefix ? `${cleanPrefix}-${chars.join('')}` : chars.join('');
}

export function formatPromoDiscount(kind: PromoKind, value: number): string {
  return kind === 'percent' ? `${value}% off` : `${formatPhp(value)} off`;
}

export function formatPromoPlans(planIds: readonly string[] | null, plans: readonly Plan[]): string {
  if (!planIds || planIds.length === 0) return 'All paid plans';
  const byId = new Map(plans.map((p) => [p.id, p.name]));
  return planIds.map((id) => byId.get(id) ?? id).join(', ');
}

export function formatPromoWindow(
  startsAt: string | null,
  endsAt: string | null,
  fmtDateTime: (iso: string) => string,
): string {
  if (!startsAt && !endsAt) return 'No end date';
  if (startsAt && !endsAt) return `Starts ${fmtDateTime(startsAt)} · No end date`;
  if (!startsAt && endsAt) return `Ends ${fmtDateTime(endsAt)}`;
  return `${fmtDateTime(startsAt!)} → ${fmtDateTime(endsAt!)}`;
}

/** Convert an ISO timestamp to `YYYY-MM-DDTHH:mm` in local time for `<input type="datetime-local">`. */
export function isoToLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Convert a `<input type="datetime-local">` value into an ISO string (or null when blank). */
export function localInputToIso(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const ms = Date.parse(trimmed);
  if (Number.isNaN(ms)) return null;
  return new Date(ms).toISOString();
}

export function emptyPromoDraft(): PromoFormDraft {
  return {
    code: '',
    kind: 'percent',
    value: '',
    allPlans: true,
    planIds: [],
    maxUses: '',
    perUserLimit: '1',
    startsAt: '',
    endsAt: '',
    active: true,
    note: '',
    banner: '',
    bannerText: '',
  };
}

export function promoToDraft(promo: PromoCode): PromoFormDraft {
  return {
    code: promo.code,
    kind: promo.kind,
    value: String(promo.value),
    allPlans: !promo.planIds || promo.planIds.length === 0,
    planIds: promo.planIds ? [...promo.planIds] : [],
    maxUses: promo.maxUses === null ? '' : String(promo.maxUses),
    perUserLimit: String(promo.perUserLimit),
    startsAt: isoToLocalInput(promo.startsAt),
    endsAt: isoToLocalInput(promo.endsAt),
    active: promo.active,
    note: promo.note ?? '',
    banner: promo.banner ?? '',
    bannerText: promo.bannerText ?? '',
  };
}

function parseIntField(
  raw: string,
  min: number,
  max: number,
  label: string,
): { value: number | null; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { value: null, error: null };
  const n = Number(trimmed);
  if (!Number.isInteger(n) || n < min || n > max) {
    return { value: null, error: `${label} must be a whole number from ${min.toLocaleString('en-PH')} to ${max.toLocaleString('en-PH')}.` };
  }
  return { value: n, error: null };
}

function validateEditableFields(
  draft: PromoFormDraft,
): { fields: Omit<PromoCodeInput, 'code'> | null; error: string | null } {
  if (draft.kind !== 'percent' && draft.kind !== 'fixed') {
    return { fields: null, error: 'Pick percentage or fixed amount.' };
  }

  const maxVal = draft.kind === 'percent' ? 100 : 1_000_000;
  const rawVal = draft.value.trim();
  if (!rawVal) {
    return {
      fields: null,
      error: draft.kind === 'percent' ? 'Enter a percentage from 1 to 100.' : 'Enter the pesos off.',
    };
  }
  const valueNum = Number(rawVal);
  if (!Number.isInteger(valueNum) || valueNum < 1 || valueNum > maxVal) {
    return {
      fields: null,
      error:
        draft.kind === 'percent'
          ? 'Enter a whole percentage from 1 to 100.'
          : 'Enter a whole peso amount from 1 to 1,000,000.',
    };
  }

  let planIds: string[] | null = null;
  if (!draft.allPlans) {
    const cleaned = draft.planIds.map((id) => id.trim()).filter((id) => /^[a-z0-9-]{2,40}$/.test(id));
    if (cleaned.length === 0) {
      return { fields: null, error: 'Pick at least one paid plan, or select All paid plans.' };
    }
    planIds = cleaned;
  }

  const maxUses = parseIntField(draft.maxUses, 1, 1_000_000, 'Max total uses');
  if (maxUses.error) return { fields: null, error: maxUses.error };

  const perUser = parseIntField(draft.perUserLimit, 1, 1000, 'Uses per user');
  if (perUser.error) return { fields: null, error: perUser.error };

  const startsRaw = draft.startsAt.trim();
  const endsRaw = draft.endsAt.trim();
  const startsAt = startsRaw ? localInputToIso(startsRaw) : null;
  const endsAt = endsRaw ? localInputToIso(endsRaw) : null;
  if (startsRaw && !startsAt) return { fields: null, error: 'Enter a valid start date and time.' };
  if (endsRaw && !endsAt) return { fields: null, error: 'Enter a valid end date and time.' };
  if (startsAt && endsAt && endsAt <= startsAt) {
    return { fields: null, error: 'The end date must be after the start date.' };
  }

  const note = draft.note.trim();
  if (note.length > 200) {
    return { fields: null, error: 'Internal note must be 200 characters or fewer.' };
  }

  return {
    fields: {
      kind: draft.kind,
      value: valueNum,
      planIds,
      maxUses: maxUses.value,
      perUserLimit: perUser.value ?? 1,
      startsAt,
      endsAt,
      active: draft.active,
      note: note || null,
      banner: draft.banner || null,
      bannerText: draft.bannerText.trim() || null,
    },
    error: null,
  };
}

/** Validate and build POST /api/admin/promos payload matching Worker `cleanPromo()`. */
export function buildCreatePromoPayload(
  draft: PromoFormDraft,
): { payload: PromoCodeInput | null; error: string | null } {
  const code = draft.code.trim().toUpperCase();
  if (!PROMO_CODE_RE.test(code)) {
    return {
      payload: null,
      error: 'Use 3 to 30 letters, numbers or dashes for the code, e.g. LAUNCH50.',
    };
  }
  const { fields, error } = validateEditableFields(draft);
  if (error || !fields) return { payload: null, error };
  return { payload: { code, ...fields }, error: null };
}

/** Validate and build PATCH /api/admin/promos/:id payload (always omits `code`). */
export function buildEditPromoPayload(
  draft: PromoFormDraft,
): { payload: Omit<PromoCodeInput, 'code'> | null; error: string | null } {
  const { fields, error } = validateEditableFields(draft);
  if (error || !fields) return { payload: null, error };
  return { payload: fields, error: null };
}
