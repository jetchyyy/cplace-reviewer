import { expect, test } from 'vitest';
import { STUDENT_CODE_HASH_RE, confirmEmail, loginEmail, resetPasswordEmail, studentCodeEmail } from './emails';

const origin = 'https://example.test';
const href = (html: string) => new URL(/<a href="([^"]+)"/.exec(html)![1].replace(/&amp;/g, '&'));

test('the student email button carries a code the Plans page can read', () => {
  const { html } = studentCodeEmail('012345', origin);
  expect(STUDENT_CODE_HASH_RE.exec(href(html).hash)?.[1]).toBe('012345');
  expect(html).toContain('>012345</td>'); // alone in its cell, so a double-click selects only the digits
});

test('account emails link to the confirm page; Ody stays off login and password emails', () => {
  const t = { code: '012345', tokenHash: 'abc' };
  for (const [make, type, ody] of [[confirmEmail, 'email', true], [loginEmail, 'email', false], [resetPasswordEmail, 'recovery', false]] as const) {
    const { html } = make(t, origin);
    const url = href(html);
    expect([url.pathname, url.searchParams.get('token_hash'), url.searchParams.get('type')]).toEqual(['/auth/confirm', 'abc', type]);
    expect(html.includes('ody-happy')).toBe(ody);
  }
});
