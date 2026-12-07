/**
 * The school email code message, in the Odyssey brand (colours, Greek key, Ody happy).
 *
 * Email apps ignore stylesheets, web fonts and SVG, so this uses tables, inline styles
 * and the PNGs in public/email. Those PNGs have their own warm-white or navy background:
 * some apps invert colours in dark mode, and Ody must never sit straight on navy.
 * Emails can't run a copy button, so the button opens checkout with the code filled in.
 */
const SITE = 'https://ceepa.odysseyph.com';
const FONT = "font-family:Inter,'Segoe UI',Helvetica,Arial,sans-serif";
const DISPLAY = "font-family:Poppins,'Segoe UI',Helvetica,Arial,sans-serif";

/** The code travels after the "#", so it never reaches server logs. It only works on the account that asked for it. */
export const STUDENT_CODE_HASH_RE = /^#student-code=(\d{6})$/;

export function studentCodeEmail(code: string, origin = SITE): { subject: string; text: string; html: string } {
  const link = `${origin}/plans#student-code=${code}`;
  return {
    subject: `${code} is your CEEPA student code`,
    text: `Your CEEPA student code:

${code}

Enter it in checkout to get the student price. It works for 15 minutes.

Or open checkout with the code filled in:
${link}

If you didn't ask for this, you can ignore this email.

CEEPA by OdysseyPH IT Solutions`,
    html: `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<title>Your CEEPA student code</title>
</head>
<body style="margin:0;padding:0;background:#F9F8F3">
<div style="display:none;max-height:0;overflow:hidden">Enter it in checkout within 15 minutes to get the student price.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#F9F8F3" style="background:#F9F8F3">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#FFFFFF" style="max-width:480px;background:#FFFFFF;border:1px solid #DCE1E8;border-radius:20px;overflow:hidden">
<tr><td bgcolor="#152839" style="background:#152839;font-size:0;line-height:0"><img src="${SITE}/email/greek-key.png" width="480" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td align="center" style="padding:28px 24px 0"><img src="${SITE}/email/ody-happy.png" width="152" height="152" alt="Ody, the Odyssey mascot, smiling" style="display:block;border:0"></td></tr>
<tr><td align="center" style="padding:20px 24px 0;${DISPLAY};font-size:26px;line-height:32px;font-weight:800;letter-spacing:-0.5px;color:#152839">Your student code.</td></tr>
<tr><td align="center" style="padding:8px 24px 0;${FONT};font-size:16px;line-height:24px;color:#45546A">Enter it in checkout to get the student price. It works for 15 minutes.</td></tr>
<tr><td style="padding:20px 24px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td align="center" bgcolor="#F9F8F3" style="background:#F9F8F3;border:2px solid #FF6F07;border-radius:16px;padding:18px 8px;${DISPLAY};font-size:40px;line-height:48px;font-weight:800;letter-spacing:6px;color:#152839;-webkit-user-select:all;user-select:all">${code}</td>
</tr></table>
</td></tr>
<tr><td align="center" style="padding:20px 24px 0">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td align="center" bgcolor="#FF6F07" style="background:#FF6F07;border-radius:999px"><a href="${link}" style="display:inline-block;padding:15px 28px;${DISPLAY};font-size:16px;line-height:20px;font-weight:700;color:#152839;text-decoration:none">Fill in the code for me</a></td>
</tr></table>
</td></tr>
<tr><td align="center" style="padding:12px 24px 28px;${FONT};font-size:14px;line-height:20px;color:#5F6A7C">To copy it instead, double-click the code,<br>or press and hold it on your phone.</td></tr>
<tr><td align="center" style="border-top:1px solid #DCE1E8;padding:20px 24px 24px;${FONT};font-size:13px;line-height:20px;color:#5F6A7C">
<img src="${SITE}/email/odyssey-mark.png" width="104" height="60" alt="Odyssey" style="display:block;border:0;margin:0 auto 10px">
CEEPA by OdysseyPH IT Solutions<br>Didn&rsquo;t ask for this? Ignore this email.
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`,
  };
}
