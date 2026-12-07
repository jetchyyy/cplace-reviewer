import { expect, test } from 'vitest';
import { isAppPath, isPushEndpoint } from './push';

test('only real push services are accepted', () => {
  for (const u of ['https://fcm.googleapis.com/fcm/send/abc', 'https://updates.push.services.mozilla.com/wpush/v2/x', 'https://web.push.apple.com/x', 'https://sg2p.notify.windows.com/w/?t=1'])
    expect(isPushEndpoint(u)).toBe(true);
  for (const u of ['http://fcm.googleapis.com/x', 'https://evil.com/fcm.googleapis.com', 'https://fcm.googleapis.com.evil.com/x', 'https://evilpush.apple.com/x', 'https://fcm.googleapis.com:8443/x', 'https://127.0.0.1/', 'x', null])
    expect(isPushEndpoint(u)).toBe(false);
});

test('notifications open pages in the app only', () => {
  for (const p of ['/', '/plans', '/play/live?x=1']) expect(isAppPath(p)).toBe(true);
  for (const p of ['//evil.com', '/\\evil.com', 'https://evil.com', 'plans', '']) expect(isAppPath(p)).toBe(false);
});
