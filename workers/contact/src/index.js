// Receives the contact chat from thisismattia.com and emails it to Mattia.
// Sends from the site's own domain (Cloudflare Email Routing); "Reply" goes to the visitor.
import { EmailMessage } from 'cloudflare:email';

const FROM = 'form@thisismattia.com';
const TO = 'thisismattia@gmail.com';
const ORIGINS = ['https://thisismattia.com', 'https://www.thisismattia.com'];
const PREVIEW = /^https:\/\/([a-z0-9-]+\.)?thisismattia\.pages\.dev$/;

const FIELDS = [
  ['name', 'Name', 120], ['email', 'Email', 200], ['company', 'Company', 300], ['role', 'They are', 80],
  ['why', 'Why now', 120], ['help', 'Looking for', 200], ['stage', 'Stage', 80], ['when', 'Start', 80], ['note', 'Notes', 4000],
];

const okOrigin = (o) => ORIGINS.includes(o) || PREVIEW.test(o);
const oneLine = (s) => s.replace(/[\r\n\t\u0000-\u001f]+/g, ' ').trim();
const b64 = (s) => { let r = ''; for (const c of new TextEncoder().encode(s)) r += String.fromCharCode(c); return btoa(r); };
const wrap = (s) => s.replace(/.{76}/g, '$&\r\n');
// Encoded header words, 39 bytes at most each and never cutting a character in half
function header(s) {
  const out = []; let cur = '';
  for (const ch of s) { if (new TextEncoder().encode(cur + ch).length > 39) { out.push(cur); cur = ''; } cur += ch; }
  if (cur) out.push(cur);
  return out.map((w) => `=?UTF-8?B?${b64(w)}?=`).join('\r\n ');
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = okOrigin(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {};
    const reply = (status, body) => Response.json(body, { status, headers: cors });

    if (!okOrigin(origin)) return reply(403, { error: 'origin' });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type, Accept', 'Access-Control-Max-Age': '86400' } });
    if (req.method !== 'POST') return reply(405, { error: 'method' });
    if (Number(req.headers.get('Content-Length') || 0) > 20000) return reply(413, { error: 'size' });

    let fd;
    try { fd = await req.formData(); } catch { return reply(400, { error: 'form' }); }
    const get = (k, max) => { const v = fd.get(k); return typeof v === 'string' ? v.trim().slice(0, max) : ''; };

    // Bots: the hidden field gets filled, or ten questions are answered in under four seconds. Say OK, send nothing.
    if (get('website', 200) || Number(get('_ms', 12)) < 4000) return reply(200, { ok: true });

    const a = Object.fromEntries(FIELDS.map(([k, , max]) => [k, k === 'note' ? get(k, max) : oneLine(get(k, max))]));
    if (!a.name) return reply(400, { error: 'name' });
    if (!/^[^\s@<>",;:]+@[^\s@<>",;:]+\.[^\s@<>",;:]+$/.test(a.email)) return reply(400, { error: 'email' });

    const text = FIELDS.filter(([k]) => a[k]).map(([k, label]) => (k === 'note' ? `\n${label}:\n${a[k]}` : `${label}: ${a[k]}`)).join('\n') +
      `\n\n--\nSent from ${origin}. Hit reply to answer ${a.name}.`;
    const subject = `New enquiry: ${a.name}${a.company ? `, ${a.company}` : ''}`.slice(0, 150);
    const raw = [
      `From: ${header('thisismattia.com')} <${FROM}>`, `To: <${TO}>`, `Reply-To: ${header(a.name)} <${a.email}>`,
      `Subject: ${header(subject)}`, `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`, `Message-ID: <${crypto.randomUUID()}@thisismattia.com>`,
      'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '', wrap(b64(text)),
    ].join('\r\n');

    try { await env.EMAIL.send(new EmailMessage(FROM, TO, raw)); } catch (e) { console.error('send failed', e?.message); return reply(502, { error: 'send' }); }
    return reply(200, { ok: true });
  },
};
