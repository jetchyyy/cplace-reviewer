/**
 * Every email CEEPA sends, in the Odyssey brand (colours, Greek key, Ody).
 *
 * Email apps ignore stylesheets, web fonts and SVG, so this uses tables, inline styles
 * and the PNGs in public/email. Those PNGs have their own warm-white or navy background:
 * some apps invert colours in dark mode, and Ody must never sit straight on navy.
 * Ody appears on welcome moments only, never on login or password emails (Ody Mascot Guidelines).
 * Nothing a user typed goes into an email, so sign-up can't be used to send someone a message.
 */
const SITE = 'https://ceepa.odysseyph.com';
const FONT = "font-family:Inter,'Segoe UI',Helvetica,Arial,sans-serif";
const DISPLAY = "font-family:Poppins,'Segoe UI',Helvetica,Arial,sans-serif";

export interface EmailMessage {
  subject: string;
  text: string;
  html: string;
}

interface Content {
  subject: string;
  /** Short heading, ending in a full stop. */
  title: string;
  intro: string;
  code?: string;
  button: { label: string; url: string };
  /** Small line under the button. */
  note?: string;
  ody?: boolean;
  ignore: string;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/'/g, '&rsquo;');

const MARK = `<img src="${SITE}/email/odyssey-mark.png" width="104" height="60" alt="Odyssey" style="display:block;border:0;margin:0 auto">`;
const ODY = `<img src="${SITE}/email/ody-happy.png" width="152" height="152" alt="Ody, the Odyssey mascot, smiling" style="display:block;border:0;margin:0 auto">`;

function render(c: Content): EmailMessage {
  const codeBox = c.code
    ? `<tr><td style="padding:20px 24px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td align="center" bgcolor="#F9F8F3" style="background:#F9F8F3;border:2px solid #FF6F07;border-radius:16px;padding:18px 8px;${DISPLAY};font-size:${c.code.length > 6 ? 32 : 40}px;line-height:48px;font-weight:800;letter-spacing:6px;color:#152839;-webkit-user-select:all;user-select:all">${c.code}</td>
</tr></table>
</td></tr>`
    : '';
  return {
    subject: c.subject,
    text: [c.title, c.code, c.intro, `${c.button.label}:\n${c.button.url}`, c.ignore, 'CEEPA by OdysseyPH IT Solutions'].filter(Boolean).join('\n\n'),
    html: `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<title>${esc(c.title)}</title>
</head>
<body style="margin:0;padding:0;background:#F9F8F3">
<div style="display:none;max-height:0;overflow:hidden">${esc(c.intro)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#F9F8F3" style="background:#F9F8F3">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#FFFFFF" style="max-width:480px;background:#FFFFFF;border:1px solid #DCE1E8;border-radius:20px;overflow:hidden">
<tr><td bgcolor="#152839" style="background:#152839;font-size:0;line-height:0"><img src="${SITE}/email/greek-key.png" width="480" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td align="center" style="padding:28px 24px 0">${c.ody ? ODY : MARK}</td></tr>
<tr><td align="center" style="padding:20px 24px 0;${DISPLAY};font-size:26px;line-height:32px;font-weight:800;letter-spacing:-0.5px;color:#152839">${esc(c.title)}</td></tr>
<tr><td align="center" style="padding:8px 24px 0;${FONT};font-size:16px;line-height:24px;color:#45546A">${esc(c.intro)}</td></tr>
${codeBox}
<tr><td align="center" style="padding:20px 24px ${c.note ? 0 : 28}px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td align="center" bgcolor="#FF6F07" style="background:#FF6F07;border-radius:999px"><a href="${esc(c.button.url)}" style="display:inline-block;padding:15px 28px;${DISPLAY};font-size:16px;line-height:20px;font-weight:700;color:#152839;text-decoration:none">${esc(c.button.label)}</a></td>
</tr></table>
</td></tr>
${c.note ? `<tr><td align="center" style="padding:12px 24px 28px;${FONT};font-size:14px;line-height:20px;color:#5F6A7C">${esc(c.note)}</td></tr>` : ''}
<tr><td align="center" style="border-top:1px solid #DCE1E8;padding:20px 24px 24px;${FONT};font-size:13px;line-height:20px;color:#5F6A7C">
${c.ody ? `${MARK}<div style="height:10px;line-height:10px">&nbsp;</div>` : ''}CEEPA by OdysseyPH IT Solutions<br>${esc(c.ignore)}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`,
  };
}

/** The code travels after the "#", so it never reaches server logs. It only works on the account that asked for it. */
export const STUDENT_CODE_HASH_RE = /^#student-code=(\d{6})$/;

/** Emails can't run a copy button, so this one's button opens checkout with the code filled in. */
export const studentCodeEmail = (code: string, origin: string) =>
  render({
    subject: `${code} is your CEEPA student code`,
    title: 'Your student code.',
    intro: 'Enter it in checkout to get the student price. It works for 15 minutes.',
    code,
    button: { label: 'Fill in the code for me', url: `${origin}/plans#student-code=${code}` },
    note: 'To copy it instead, double-click the code, or press and hold it on your phone.',
    ody: true,
    ignore: "Didn't ask for this? Ignore this email.",
  });

/** A one-time code and link from Supabase. Both work once, for an hour (Supabase's default). */
export interface AuthToken {
  code: string;
  tokenHash: string;
}

const confirmUrl = (origin: string, t: AuthToken, type: 'email' | 'recovery') =>
  `${origin}/auth/confirm?token_hash=${encodeURIComponent(t.tokenHash)}&type=${type}`;

export const confirmEmail = (t: AuthToken, origin: string) =>
  render({
    subject: `${t.code} is your CEEPA confirmation code`,
    title: 'Welcome to CEEPA.',
    intro: 'Confirm your email to start reviewing. Tap the button, or enter this code in CEEPA within 1 hour.',
    code: t.code,
    button: { label: 'Confirm my email', url: confirmUrl(origin, t, 'email') },
    note: 'Using the CEEPA app? Enter the code there. The button opens your browser.',
    ody: true,
    ignore: "Didn't sign up? Ignore this email.",
  });

export const loginEmail = (t: AuthToken, origin: string) =>
  render({
    subject: `${t.code} is your CEEPA login code`,
    title: 'Your login code.',
    intro: 'Enter this code in CEEPA, or tap the button to log in. It works once, for 1 hour.',
    code: t.code,
    button: { label: 'Log in to CEEPA', url: confirmUrl(origin, t, 'email') },
    note: 'Using the CEEPA app? Enter the code there. The button opens your browser.',
    ignore: "Didn't ask to log in? Ignore this email and don't share the code.",
  });

export const resetPasswordEmail = (t: AuthToken, origin: string) =>
  render({
    subject: 'Set a new CEEPA password',
    title: 'Set a new password.',
    intro: 'Tap the button to choose a new password. The link works once, for 1 hour.',
    button: { label: 'Set a new password', url: confirmUrl(origin, t, 'recovery') },
    ignore: "Didn't ask for this? Ignore this email. Your password stays the same.",
  });
