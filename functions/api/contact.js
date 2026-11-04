const VERSION = 'direct-inquiry-v3';
const LIMIT = 20000;
const traffic = new Map();
const services = new Set(['National banking program', 'Financial services location program', 'Physical security', 'Technology infrastructure', 'Communications & VoIP', 'National deployment', 'Service & support']);
const priorities = new Set(['Explore a partnership', 'Plan a branch rollout', 'Plan a rollout or refresh', 'Review existing systems', 'Improve ongoing support', 'Discuss relevant experience privately', 'Review vendor qualifications', 'Discuss security & confidentiality', 'Evaluate one location']);
const documents = new Set(['Licensing requirements', 'Insurance documentation', 'Technician qualifications', 'Field coverage and capacity', 'Reporting and closeout records', 'Service expectations', 'Private experience discussion']);
const headers = {
  'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
};
function json(data, status = 200) { return new Response(JSON.stringify(data), { status, headers }); }
function permitted(url) {
  return ['www.3dtsi.com', '3dtsi.com', '3dtsiservice.pages.dev'].includes(url.hostname) || url.hostname.endsWith('.3dtsiservice.pages.dev') || (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname));
}
function clean(value, max) {
  if (typeof value !== 'string' || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) return null;
  return value.trim();
}
async function readBody(request) {
  if (Number(request.headers.get('content-length')) > LIMIT) throw new Error('size');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('body');
  const chunks = []; let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > LIMIT) { await reader.cancel(); throw new Error('size'); }
    chunks.push(value);
  }
  const combined = new Uint8Array(length); let offset = 0;
  for (const chunk of chunks) { combined.set(chunk, offset); offset += chunk.length; }
  return new TextDecoder().decode(combined);
}
function responseFor(request, data, status) {
  if ((request.headers.get('content-type') || '').includes('application/json')) return json(data, status);
  const title = data.success ? 'Your request is on its way to 3D.' : 'Your request could not be sent.';
  const message = data.success ? 'The email service accepted your inquiry for delivery to our team. We will use the contact information you provided to follow up.' : 'Please return to the form and review your information, or contact us directly.';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | 3D Technology Services</title><link rel="stylesheet" href="/styles.css"></head><body><main class="wrap section privacy"><a class="brand" href="/"><img src="/assets/3d-logo-640.webp" alt="3D Technology Services"></a><h1>${title}</h1><p>${message}</p><p><a href="tel:+19168599111">(916) 859-9111</a> · <a href="mailto:agoodson@3dtsi.com">agoodson@3dtsi.com</a></p><p><a class="text-link" href="/#contact">Return to 3D ↗</a></p></main></body></html>`;
  return new Response(html, { status, headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' } });
}
export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  if (!permitted(url)) return json({ success: false, error: 'This request cannot be accepted.' }, 403);
  if (request.method === 'GET') return json({ available: Boolean(env.RESEND_API_KEY), version: VERSION });
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, POST' } });
  if (request.headers.get('origin') !== url.origin) return json({ success: false, error: 'This request cannot be accepted.' }, 403);
  const type = request.headers.get('content-type') || '';
  if (!type.includes('application/json') && !type.includes('application/x-www-form-urlencoded')) return json({ success: false, error: 'Unsupported request format.' }, 415);
  let data;
  try {
    const raw = await readBody(request);
    if (type.includes('application/json')) data = JSON.parse(raw);
    else {
      const form = new URLSearchParams(raw);
      data = Object.fromEntries(form);
      data.documents = form.getAll('documents');
    }
  } catch (error) {
    return responseFor(request, { success: false, error: error.message === 'size' ? 'Please shorten your message.' : 'Please review your details and try again.' }, error.message === 'size' ? 413 : 400);
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return json({ success: false, error: 'Please review your details.' }, 400);
  // Ignore legacy autofill metadata: hidden company fields can be populated by browsers.
  // Request validation, origin checks, size limits, and bounded rate limits remain below.
  const limits = { name: 120, institution: 160, email: 254, phone: 60, industry: 100, service: 100, footprint: 80, priority: 100, regions: 200, timing: 120, message: 3000, requestId: 36 };
  const fields = {};
  for (const [key, max] of Object.entries(limits)) {
    fields[key] = clean(data[key] ?? '', max);
    if (fields[key] === null) return responseFor(request, { success: false, error: 'Please review the length and format of your details.' }, 400);
  }
  if (!fields.name || !fields.institution || !fields.message || !/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(fields.email) || /[\r\n]/.test(fields.name + fields.institution)) return responseFor(request, { success: false, error: 'Please provide your name, organization, a valid email address, and a short message.' }, 400);
  if (!services.has(fields.service) || !priorities.has(fields.priority)) return responseFor(request, { success: false, error: 'Please select an area of interest and a priority.' }, 400);
  if (fields.requestId && !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(fields.requestId)) return json({ success: false, error: 'Please refresh the page and try again.' }, 400);
  const requested = data.documents ?? [];
  if (!Array.isArray(requested) || requested.length > documents.size || requested.some(item => !documents.has(item))) return json({ success: false, error: 'Please review the requested materials.' }, 400);
  if (!env.RESEND_API_KEY) return responseFor(request, { success: false, error: 'Direct delivery is temporarily unavailable. Please use the email option below or call (916) 859-9111.' }, 503);
  // Best-effort, bounded per-instance abuse control. Provider idempotency prevents duplicate retries.
  const now = Date.now();
  for (const [ip, record] of traffic) if (now - record.started > 60000) traffic.delete(ip);
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  const record = traffic.get(ip) || { started: now, count: 0 };
  if (record.count >= 3 || (traffic.size >= 2000 && !traffic.has(ip))) return json({ success: false, error: 'Please wait a minute before trying again, or call our team.' }, 429);
  record.count++; traffic.set(ip, record);
  const requestId = fields.requestId || crypto.randomUUID();
  const reference = requestId.slice(0, 8).toUpperCase();
  const subjects = { 'Evaluate one location': 'One-location evaluation', 'Review vendor qualifications': 'Qualification materials request', 'Discuss relevant experience privately': 'Private experience discussion', 'Discuss security & confidentiality': 'Security and NDA discussion', 'Plan a branch rollout': 'Branch rollout review' };
  const subject = `${subjects[fields.priority] || 'Financial services inquiry'} - ${fields.institution}`;
  const text = `New 3D website inquiry\nReference: ${reference}\n\nName: ${fields.name}\nOrganization: ${fields.institution}\nEmail: ${fields.email}\nPhone: ${fields.phone || 'Not provided'}\nOrganization type: ${fields.industry || 'Not specified'}\nArea of interest: ${fields.service}\nLocation range: ${fields.footprint || 'Not specified'}\nPriority: ${fields.priority}\nGeneral regions: ${fields.regions || 'Not specified'}\nTarget timing: ${fields.timing || 'Not specified'}\nRequested qualification materials: ${[...new Set(requested)].join('; ') || 'Not specified'}\n\nMessage:\n${fields.message}\n\nSubmitted through https://www.3dtsi.com/. Review confidentiality obligations before sharing customer-specific information.`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: controller.signal,
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `website-inquiry/${requestId}` },
      body: JSON.stringify({ from: '3D Technology Services <dispatch@3dtsispecials.com>', to: ['agoodson@3dtsi.com'], reply_to: fields.email, subject, text })
    });
    let receipt;
    try { receipt = await result.json(); } catch { receipt = null; }
    if (!result.ok || !receipt?.id) return responseFor(request, { success: false, error: 'We could not confirm email delivery. Please retry or use the email option below.' }, 502);
    return responseFor(request, { success: true, reference }, 200);
  } catch {
    return responseFor(request, { success: false, error: 'We could not confirm email delivery. Your details are still on this page; please retry or use the email option.' }, 502);
  } finally { clearTimeout(timeout); }
}
