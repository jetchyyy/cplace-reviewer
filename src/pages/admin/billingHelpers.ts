import { QR_MAX_CHARS, type Plan, type PlanInput } from '../../shared/billing';

export const ACCEPTED_QR_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
export const QR_MAX_DIM = 600;

/** Fit (width, height) inside maxDim × maxDim without upscaling. */
export function fitDimensions(width: number, height: number, maxDim = QR_MAX_DIM): { width: number; height: number } {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const scale = Math.min(1, maxDim / Math.max(w, h));
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
  };
}

/**
 * Downscale a user-selected QR image to at most 600×600 on an offscreen canvas
 * and encode it as image/png (or image/jpeg if smaller). Rejects if the result
 * still exceeds QR_MAX_CHARS.
 */
export async function processQrImage(file: File, maxDim = QR_MAX_DIM): Promise<string> {
  if (!ACCEPTED_QR_TYPES.has(file.type)) {
    throw new Error('Upload the QR code as a PNG, JPG, or WebP image.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read that image file. Try another PNG, JPG, or WebP.'));
      el.src = objectUrl;
    });

    const { width, height } = fitDimensions(img.naturalWidth, img.naturalHeight, maxDim);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Your browser could not prepare the QR image.');

    // Fill white so transparent PNGs stay scannable if encoded as JPEG.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    const png = canvas.toDataURL('image/png');
    const jpeg = canvas.toDataURL('image/jpeg', 0.85);
    let best = png.length <= jpeg.length ? png : jpeg;

    if (best.length > QR_MAX_CHARS) {
      const smallerJpeg = canvas.toDataURL('image/jpeg', 0.7);
      if (smallerJpeg.length < best.length) best = smallerJpeg;
    }

    if (best.length > QR_MAX_CHARS) {
      throw new Error('That QR image is still too large after resizing. Crop closer to the QR code or use a simpler image.');
    }

    return best;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export interface PlanDraft {
  name: string;
  pricePhp: string;
  comparePhp: string;
  durationDays: string;
  periodLabel: string;
  tagline: string;
  featuresText: string;
  highlight: boolean;
  active: boolean;
  sort: string;
}

export function planToDraft(plan: Plan): PlanDraft {
  return {
    name: plan.name,
    pricePhp: plan.pricePhp === null ? '' : String(plan.pricePhp),
    comparePhp: plan.comparePhp === null ? '' : String(plan.comparePhp),
    durationDays: plan.durationDays === null ? '' : String(plan.durationDays),
    periodLabel: plan.periodLabel ?? '',
    tagline: plan.tagline ?? '',
    featuresText: plan.features.join('\n'),
    highlight: plan.highlight,
    active: plan.active,
    sort: String(plan.sort),
  };
}

function parseOptionalInt(raw: string, label: string, min: number, max: number): { value: number | null; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { value: null, error: null };
  const n = Number(trimmed);
  if (!Number.isInteger(n) || n < min || n > max) {
    return { value: null, error: `${label} must be a whole number from ${min} to ${max}.` };
  }
  return { value: n, error: null };
}

/** Build a PATCH body containing only fields that differ from the original plan. */
export function diffPlanPatch(original: Plan, draft: PlanDraft): { patch: PlanInput; error: string | null } {
  const patch: PlanInput = {};

  const name = draft.name.trim();
  if (!name) return { patch, error: 'Give the plan a name.' };
  if (name !== original.name) patch.name = name;

  if (original.kind !== 'custom') {
    const price = parseOptionalInt(draft.pricePhp, 'Price', 0, 1_000_000);
    if (price.error) return { patch, error: price.error };
    if (original.kind === 'paid' && price.value === null) {
      return { patch, error: 'Paid plans need a price in pesos.' };
    }
    if (price.value !== original.pricePhp) patch.pricePhp = price.value;

    const compare = parseOptionalInt(draft.comparePhp, 'Compare-at price', 0, 1_000_000);
    if (compare.error) return { patch, error: compare.error };
    if (compare.value !== original.comparePhp) patch.comparePhp = compare.value;
  }

  if (original.kind === 'paid') {
    const days = parseOptionalInt(draft.durationDays, 'Duration', 1, 3650);
    if (days.error) return { patch, error: days.error };
    if (days.value === null) return { patch, error: 'Paid plans need a duration in days.' };
    if (days.value !== original.durationDays) patch.durationDays = days.value;
  }

  const periodLabel = draft.periodLabel.trim() || null;
  if (periodLabel !== (original.periodLabel ?? null)) patch.periodLabel = periodLabel;

  const tagline = draft.tagline.trim() || null;
  if (tagline !== (original.tagline ?? null)) patch.tagline = tagline;

  const features = draft.featuresText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (features.length > 12) {
    return { patch, error: 'Plans can have at most 12 features.' };
  }
  if (features.length !== original.features.length || features.some((f, i) => f !== original.features[i])) {
    patch.features = features;
  }

  if (draft.highlight !== original.highlight) patch.highlight = draft.highlight;
  if (draft.active !== original.active) patch.active = draft.active;

  const sort = parseOptionalInt(draft.sort, 'Sort order', -1000, 1000);
  if (sort.error) return { patch, error: sort.error };
  const sortValue = sort.value ?? 0;
  if (sortValue !== original.sort) patch.sort = sortValue;

  return { patch, error: null };
}
