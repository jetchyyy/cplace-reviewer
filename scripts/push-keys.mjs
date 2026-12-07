// Creates the key that signs push notifications and saves it on the Worker as VAPID_JWK.
// Run once: npm run push:keys. A new key would switch off notifications on every device.
import { spawnSync } from 'node:child_process';

const wrangler = (args, input) => spawnSync('npx', ['wrangler', ...args], { input: input ?? '', encoding: 'utf8' });

const list = wrangler(['secret', 'list']);
if (list.status !== 0) {
  console.error(list.stderr || list.stdout);
  process.exit(1);
}
if (list.stdout.includes('"VAPID_JWK"')) {
  console.log('Push keys are already set up. Nothing changed.');
  process.exit(0);
}
const { privateKey } = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const { kty, crv, x, y, d } = await crypto.subtle.exportKey('jwk', privateKey);
const put = wrangler(['secret', 'put', 'VAPID_JWK'], JSON.stringify({ kty, crv, x, y, d }));
console.log(put.status === 0 ? 'Push keys saved. Notifications are ready.' : put.stderr || put.stdout);
process.exit(put.status ?? 1);
