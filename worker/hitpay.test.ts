import { describe, expect, it } from 'vitest';
import { paidPayment, verifySignature, webhookHints } from './hitpay';

describe('verifySignature', () => {
  const salt = 'test-salt';
  const body = JSON.stringify({ id: 'abc', status: 'completed' });
  let good = '';

  it('computes a 64-char hex digest', async () => {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(salt), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body)));
    good = [...mac].map((b) => b.toString(16).padStart(2, '0')).join('');
    expect(good).toHaveLength(64);
  });
  it('matches the standard HMAC-SHA256 test vector', async () => {
    const msg = 'The quick brown fox jumps over the lazy dog';
    expect(await verifySignature('key', msg, 'f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8')).toBe(true);
  });
  it('accepts the HMAC-SHA256 hex of the raw body', async () => {
    expect(await verifySignature(salt, body, good)).toBe(true);
    expect(await verifySignature(salt, body, good.toUpperCase())).toBe(true);
  });
  it('rejects a wrong, missing or tampered signature', async () => {
    expect(await verifySignature(salt, body, null)).toBe(false);
    expect(await verifySignature(salt, body, 'deadbeef')).toBe(false);
    expect(await verifySignature(salt, body + ' ', good)).toBe(false);
    expect(await verifySignature('other', body, good)).toBe(false);
  });
});

describe('webhookHints', () => {
  it('finds ids, references and emails in a payment request body', () => {
    const h = webhookHints(
      JSON.stringify({ id: 'pr-1', reference_number: 'CEEPA-P12', email: 'A@x.com', payments: [{ id: 'pay-1' }] }),
      'application/json',
    );
    expect(h.ids).toContain('pr-1');
    expect(h.refs).toEqual(['CEEPA-P12']);
    expect(h.emails).toEqual(['a@x.com']);
    expect(h.recurring).toBe(false);
  });
  it('reads form bodies and flags recurring charges', () => {
    const h = webhookHints('payment_request_id=pr-2&reference_number=CEEPA-S3&channel=recurrent', 'application/x-www-form-urlencoded');
    expect(h.ids).toContain('pr-2');
    expect(h.refs).toContain('CEEPA-S3');
    expect(h.recurring).toBe(true);
  });
  it('survives junk', () => {
    expect(webhookHints('not json', 'application/json')).toEqual({ ids: [], refs: [], emails: [], recurring: false });
  });
});

describe('paidPayment', () => {
  const base = { id: 'pr', url: '', amount: '199.00', currency: 'PHP' };
  it('returns the succeeded payment only when the request is completed', () => {
    expect(paidPayment({ ...base, status: 'pending', payments: [] })).toBeNull();
    const p = { id: 'p1', status: 'succeeded', amount: '199.00', currency: 'PHP' };
    expect(paidPayment({ ...base, status: 'completed', payments: [{ ...p, id: 'p0', status: 'failed' }, p] })).toBe(p);
  });
});
