import 'server-only';

/** Optional notice by email. The message is already saved, so a mail problem is logged and never shown to the visitor. */
export async function sendContactMail(m: { name: string; email: string; country: string; topic: string; message: string }) {
  const { RESEND_API_KEY: key, MAIL_FROM: from, MAIL_TO: to } = process.env;
  if (!key || !from || !to) return;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ from, to: to.split(',').map((x) => x.trim()), reply_to: m.email, subject: `Website message: ${m.topic}, ${m.name}`, text: `${m.message}\n\n${m.name}\n${m.email}\n${m.country}` }),
    });
    if (!r.ok) console.error('Mail service answered', r.status);
  } catch (e) { console.error('Mail service failed', e); }
}
