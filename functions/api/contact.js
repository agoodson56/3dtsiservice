/**
 * 3D TSI Contact Form — Cloudflare Pages Function
 * Sends form submissions to info@3dtsi.com via Resend API
 * Uses 3dtsispecials.com verified domain (same as 3D Dispatch)
 * 
 * Required Environment Variable:
 *   RESEND_API_KEY — Resend API key (same key used by 3D Dispatch)
 * 
 * POST /api/contact
 */

// ── Rate Limiting ──
const rateLimitMap = new Map();

function checkRateLimit(ip) {
    const now = Date.now();
    const window = 60000; // 1 minute
    const maxRequests = 3;
    const record = rateLimitMap.get(ip);

    if (!record || now - record.start > window) {
        rateLimitMap.set(ip, { start: now, count: 1 });
        return false;
    }
    if (record.count >= maxRequests) return true;
    record.count++;
    return false;
}

// ── Spam Detection ──
function detectSpam(data) {
    if (data._honey && data._honey.trim() !== '') return true;
    if (data._loaded) {
        const elapsed = Date.now() - parseInt(data._loaded, 10);
        if (elapsed < 2000) return true;
    }
    return false;
}

// ── Sanitize ──
function clean(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
}

// ── Service Labels ──
function serviceLabel(val) {
    const labels = {
        security: 'Security Systems (Surveillance, Access Control)',
        cabling: 'Structured Cabling (Cat6A, Fiber)',
        av: 'Audio & Video (Conferencing, Signage)',
        networking: 'Networking (WiFi 6E, Switching, Firewall)',
        fire: 'Fire & Life Safety (Alarm, Notification)',
        support: 'Service & Support (Maintenance, SLA)',
    };
    return labels[val] || val || 'Not specified';
}

// ── Notification Email (to 3D TSI) ──
function notificationEmail(data) {
    const name = `${clean(data.firstName)} ${clean(data.lastName)}`;
    const email = clean(data.email);
    const phone = clean(data.phone) || 'Not provided';
    const service = serviceLabel(data.service);
    const message = clean(data.message) || 'No details provided';
    const timestamp = new Date().toLocaleString('en-US', {
        timeZone: 'America/Los_Angeles',
        dateStyle: 'full',
        timeStyle: 'short',
    });

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f5f5f5;margin:0;padding:0}
.wrap{max-width:600px;margin:0 auto;background:#fff}
.hdr{background:linear-gradient(135deg,#0D9488,#0F766E);padding:32px 40px}
.hdr h1{color:#fff;font-size:22px;font-weight:300;margin:0;letter-spacing:1px}
.hdr p{color:rgba(255,255,255,.8);font-size:13px;margin:8px 0 0}
.bd{padding:32px 40px}
.fld{margin-bottom:20px}
.lbl{font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#0D9488;font-weight:600;margin-bottom:4px}
.val{font-size:15px;color:#1a1a2e;line-height:1.6}
.msg{background:#f8fafb;border-left:3px solid #0D9488;padding:16px 20px;margin-top:8px}
.msg p{margin:0;font-size:14px;color:#374151;line-height:1.8;white-space:pre-wrap}
hr{border:none;border-top:1px solid #e5e7eb;margin:24px 0}
.ft{padding:20px 40px;background:#f8fafb;border-top:1px solid #e5e7eb}
.ft p{font-size:12px;color:#9ca3af;margin:0}
.reply{display:inline-block;background:#0D9488;color:#fff;padding:10px 24px;text-decoration:none;font-size:13px;letter-spacing:1px;margin-top:16px}
</style>
</head>
<body>
<div class="wrap">
  <div class="hdr">
    <h1>New Consultation Request</h1>
    <p>Submitted via 3D TSI Service Site</p>
  </div>
  <div class="bd">
    <div class="fld"><div class="lbl">Name</div><div class="val">${name}</div></div>
    <div class="fld"><div class="lbl">Email</div><div class="val"><a href="mailto:${email}" style="color:#0D9488">${email}</a></div></div>
    <div class="fld"><div class="lbl">Phone</div><div class="val">${phone}</div></div>
    <div class="fld"><div class="lbl">Service Needed</div><div class="val">${service}</div></div>
    <hr>
    <div class="fld"><div class="lbl">Project Details</div><div class="msg"><p>${message}</p></div></div>
    <a href="mailto:${email}?subject=Re: Your 3D TSI Consultation Request" class="reply">Reply to ${clean(data.firstName)}</a>
  </div>
  <div class="ft">
    <p>Received ${timestamp} (Pacific Time)</p>
    <p>Sent automatically from 3dtsiservice.pages.dev</p>
  </div>
</div>
</body>
</html>`;
}

// ── Confirmation Email (to submitter) ──
function confirmationEmail(firstName) {
    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f5f5f5;margin:0;padding:0}
.wrap{max-width:600px;margin:0 auto;background:#fff}
.hdr{background:linear-gradient(135deg,#0D9488,#0F766E);padding:32px 40px}
.hdr h1{color:#fff;font-size:22px;font-weight:300;margin:0}
.bd{padding:32px 40px;color:#374151;font-size:15px;line-height:1.8}
.bd p{margin:0 0 16px}
.ft{padding:20px 40px;background:#f8fafb;border-top:1px solid #e5e7eb}
.ft p{font-size:12px;color:#9ca3af;margin:0}
</style>
</head>
<body>
<div class="wrap">
  <div class="hdr"><h1>Thank You, ${clean(firstName)}</h1></div>
  <div class="bd">
    <p>We've received your consultation request and a member of our team will respond within 24 hours.</p>
    <p>If you need immediate assistance, please call us at <strong>(916) 859-9111</strong> or toll-free at <strong>(800) 733-3453</strong>.</p>
    <p>Best regards,<br><strong>3D Technology Services</strong></p>
  </div>
  <div class="ft">
    <p>3D Technology Services, Inc. | 11365 Sunrise Gold Circle, Rancho Cordova, CA 95742</p>
    <p>(916) 859-9111 | info@3dtsi.com</p>
  </div>
</div>
</body>
</html>`;
}

// ── CORS Headers ──
const ALLOWED_ORIGINS = [
    'https://3dtsiservice.pages.dev',
    'https://www.3dtsi.com',
    'https://3dtsi.com',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
];

function getCorsHeaders(request) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
    return {
        'Access-Control-Allow-Origin': allowedOrigin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    };
}

function isAllowedOrigin(request) {
    const origin = request.headers.get('Origin') || '';
    return ALLOWED_ORIGINS.includes(origin) || origin === '';
}

function jsonResponse(body, status = 200, request = null) {
    const corsHeaders = request ? getCorsHeaders(request) : { 'Access-Control-Allow-Origin': ALLOWED_ORIGINS[0] };
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
}

// ── POST Handler ──
export async function onRequestPost(context) {
    const { request, env } = context;

    try {
        // Origin validation (CSRF protection)
        if (!isAllowedOrigin(request)) {
            return jsonResponse({ success: false, error: 'Forbidden.' }, 403, request);
        }

        // Rate limit
        const ip = request.headers.get('cf-connecting-ip') || 'unknown';
        if (checkRateLimit(ip)) {
            return jsonResponse({ success: false, error: 'Too many requests. Please wait a moment.' }, 429, request);
        }

        // Parse body
        const data = await request.json();

        // Spam check — silently accept to confuse bots
        if (detectSpam(data)) {
            return jsonResponse({ success: true }, 200, request);
        }

        // Validate
        if (!data.firstName?.trim() || !data.lastName?.trim() || !data.email?.trim()) {
            return jsonResponse({ success: false, error: 'First name, last name, and email are required.' }, 400, request);
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            return jsonResponse({ success: false, error: 'Please provide a valid email address.' }, 400, request);
        }

        // Check API key
        const apiKey = env.RESEND_API_KEY;
        if (!apiKey) {
            console.error('RESEND_API_KEY not set');
            return jsonResponse({ success: false, error: 'Email service not configured. Please call us at (916) 859-9111.' }, 500, request);
        }

        const firstName = clean(data.firstName);
        const lastName = clean(data.lastName);
        const subject = `New Consultation Request: ${firstName} ${lastName} — ${serviceLabel(data.service)}`;

        // Send notification to 3D TSI
        const sendResult = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                from: '3D TSI Service Site <dispatch@3dtsispecials.com>',
                to: ['info@3dtsi.com'],
                cc: ['agoodson@3dtsi.com'],
                reply_to: data.email,
                subject,
                html: notificationEmail(data),
            }),
        });

        if (!sendResult.ok) {
            const errBody = await sendResult.text();
            console.error('Email send failed:', sendResult.status, errBody);
            return jsonResponse({ success: false, error: 'Failed to send. Please try again or call (916) 859-9111.' }, 500, request);
        }

        // Note: Confirmation email to submitter removed for security (prevents email relay abuse)

        return jsonResponse({ success: true, message: 'Your request has been submitted successfully.' }, 200, request);

    } catch (err) {
        console.error('Contact handler error:', err);
        return jsonResponse({ success: false, error: 'An unexpected error occurred. Please try again.' }, 500, request);
    }
}

// ── OPTIONS Preflight ──
export async function onRequestOptions(context) {
    return new Response(null, { status: 204, headers: getCorsHeaders(context.request) });
}

