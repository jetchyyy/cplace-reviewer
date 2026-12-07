/**
 * Web Push with the Worker's built-in crypto: the message is encrypted for one browser
 * (RFC 8291, aes128gcm) and the request is signed with our VAPID key (RFC 8292).
 */
export interface PushTarget {
  endpoint: string;
  p256dh: string;
  auth: string;
}

const enc = new TextEncoder();
const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const concat = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};

/** The public key browsers subscribe with, from the VAPID_JWK secret. Null when it isn't set or is broken. */
export function vapidPublicKey(jwk: string | undefined): string | null {
  if (!jwk) return null;
  try {
    const { x, y, d } = JSON.parse(jwk) as JsonWebKey;
    return x && y && d ? b64u(concat(new Uint8Array([4]), unb64u(x), unb64u(y))) : null;
  } catch {
    return null;
  }
}

/** Returns a function giving the Authorization header for an endpoint (one signature per push service). */
export async function vapidSigner(jwk: string, subject: string): Promise<(endpoint: string) => Promise<string>> {
  const { kty, crv, x, y, d } = JSON.parse(jwk) as JsonWebKey;
  const key = await crypto.subtle.importKey('jwk', { kty, crv, x, y, d }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const publicKey = vapidPublicKey(jwk);
  const cache = new Map<string, Promise<string>>();
  return (endpoint) => {
    const aud = new URL(endpoint).origin;
    let header = cache.get(aud);
    if (!header) {
      header = (async () => {
        const part = (o: object) => b64u(enc.encode(JSON.stringify(o)));
        const unsigned = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })}`;
        const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(unsigned));
        return `vapid t=${unsigned}.${b64u(new Uint8Array(sig))}, k=${publicKey}`;
      })();
      cache.set(aud, header);
    }
    return header;
  };
}

async function hkdf(salt: Uint8Array, secret: Uint8Array, info: Uint8Array, bytes: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, bytes * 8));
}

export async function encryptPush(target: PushTarget, message: string): Promise<Uint8Array> {
  const browserKey = unb64u(target.p256dh);
  const curve = { name: 'ECDH', namedCurve: 'P-256' };
  const ours = (await crypto.subtle.generateKey(curve, true, ['deriveBits'])) as CryptoKeyPair;
  const ourKey = new Uint8Array((await crypto.subtle.exportKey('raw', ours.publicKey)) as ArrayBuffer);
  const theirs = await crypto.subtle.importKey('raw', browserKey, curve, false, []);
  // Cloudflare's types call this field $public; the runtime and the standard use public.
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: theirs } as unknown as SubtleCryptoDeriveKeyAlgorithm, ours.privateKey, 256));

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const secret = await hkdf(unb64u(target.auth), shared, concat(enc.encode('WebPush: info\0'), browserKey, ourKey), 32);
  const contentKey = await hkdf(salt, secret, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, secret, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', contentKey, 'AES-GCM', false, ['encrypt']);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, concat(enc.encode(message), new Uint8Array([2]))));
  // Header: salt, record size (4096), key length, our public key.
  return concat(salt, new Uint8Array([0, 0, 16, 0, ourKey.length]), ourKey, sealed);
}
