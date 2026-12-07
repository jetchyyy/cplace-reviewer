import { expect, test } from 'vitest';
import { STUDENT_CODE_HASH_RE, studentCodeEmail } from './studentCodeEmail';

test('the email button carries a code the Plans page can read', () => {
  const { html } = studentCodeEmail('012345');
  const href = /<a href="([^"]+)"/.exec(html)![1];
  expect(STUDENT_CODE_HASH_RE.exec(new URL(href).hash)?.[1]).toBe('012345');
  // Alone in its cell, so a double-click selects only the digits.
  expect(html).toContain('>012345</td>');
});
