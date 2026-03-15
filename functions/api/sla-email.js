/**
 * 3D TSI SLA Proposal Email — Cloudflare Pages Function
 * Sends SLA proposal emails server-side via Resend API
 * Replaces client-side EmailJS to eliminate exposed credentials
 *
 * Required Environment Variable:
 *   RESEND_API_KEY — Resend API key (same key used by contact form)
 *
 * POST /api/sla-email
 */

// ── CORS & Origin Validation ──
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

// ── Rate Limiting ──
const rateLimitMap = new Map();

function checkRateLimit(ip) {
    const now = Date.now();
    const window = 60000;
    const maxRequests = 5;
    const record = rateLimitMap.get(ip);

    if (!record || now - record.start > window) {
        rateLimitMap.set(ip, { start: now, count: 1 });
        return false;
    }
    if (record.count >= maxRequests) return true;
    record.count++;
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

function jsonResponse(body, status, request) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...getCorsHeaders(request), 'Content-Type': 'application/json' },
    });
}

// ── Build SLA Proposal Email HTML ──
function buildProposalEmail(data) {
    const timestamp = new Date().toLocaleString('en-US', {
        timeZone: 'America/Los_Angeles',
        dateStyle: 'full',
        timeStyle: 'short',
    });

    const isSigned = data.type === 'signed';
    const statusBadge = isSigned
        ? '<span style="background:#27ae60;color:#fff;padding:4px 12px;border-radius:4px;font-size:12px;font-weight:bold;">✅ SIGNED</span>'
        : '<span style="background:#f39c12;color:#fff;padding:4px 12px;border-radius:4px;font-size:12px;font-weight:bold;">📋 FOR REVIEW</span>';

    return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f5f5f5;margin:0;padding:0">
<div style="max-width:600px;margin:0 auto;background:#fff">
  <div style="background:linear-gradient(135deg,#0D9488,#0F766E);padding:32px 40px">
    <h1 style="color:#fff;font-size:22px;font-weight:300;margin:0;letter-spacing:1px">SLA Proposal ${statusBadge}</h1>
    <p style="color:rgba(255,255,255,.8);font-size:13px;margin:8px 0 0">3D Technology Services — Service Contract</p>
  </div>
  <div style="padding:32px 40px">
    <div style="margin-bottom:20px">
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#0D9488;font-weight:600;margin-bottom:4px">Customer</div>
      <div style="font-size:15px;color:#1a1a2e;line-height:1.6">${clean(data.clientName)}</div>
    </div>
    <div style="margin-bottom:20px">
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#0D9488;font-weight:600;margin-bottom:4px">Email</div>
      <div style="font-size:15px;color:#1a1a2e;line-height:1.6"><a href="mailto:${clean(data.clientEmail)}" style="color:#0D9488">${clean(data.clientEmail)}</a></div>
    </div>
    <div style="margin-bottom:20px">
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#0D9488;font-weight:600;margin-bottom:4px">Property</div>
      <div style="font-size:15px;color:#1a1a2e;line-height:1.6">${clean(data.propertyName)}</div>
    </div>
    <div style="margin-bottom:20px">
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#0D9488;font-weight:600;margin-bottom:4px">Address</div>
      <div style="font-size:15px;color:#1a1a2e;line-height:1.6">${clean(data.propertyAddress)}</div>
    </div>
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0">
    <div style="margin-bottom:20px">
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#0D9488;font-weight:600;margin-bottom:4px">Proposal Details</div>
      <div style="background:#f8fafb;border-left:3px solid #0D9488;padding:16px 20px;margin-top:8px">
        <p style="margin:0;font-size:14px;color:#374151;line-height:1.8;white-space:pre-wrap">${clean(data.proposalSummary)}</p>
      </div>
    </div>
    ${isSigned ? `
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0">
    <div style="margin-bottom:20px">
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#0D9488;font-weight:600;margin-bottom:4px">Signatures</div>
      <p style="font-size:14px;color:#374151;">Customer signed: ${clean(data.customerSignDate)}</p>
      <p style="font-size:14px;color:#374151;">Company signed: ${clean(data.companySignDate)}</p>
    </div>
    ` : ''}
  </div>
  <div style="padding:20px 40px;background:#f8fafb;border-top:1px solid #e5e7eb">
    <p style="font-size:12px;color:#9ca3af;margin:0">Received ${timestamp} (Pacific Time)</p>
    <p style="font-size:12px;color:#9ca3af;margin:4px 0 0">Sent from 3D TSI SLA Proposal Generator</p>
  </div>
</div>
</body>
</html>`;
}

// ── POST Handler ──
export async function onRequestPost(context) {
    const { request, env } = context;

    try {
        // Origin validation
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

        // Validate required fields
        if (!data.clientName?.trim() || !data.clientEmail?.trim()) {
            return jsonResponse({ success: false, error: 'Client name and email are required.' }, 400, request);
        }

        // Check API key
        const apiKey = env.RESEND_API_KEY;
        if (!apiKey) {
            console.error('RESEND_API_KEY not set');
            return jsonResponse({ success: false, error: 'Email service not configured. Please contact support.' }, 500, request);
        }

        const isSigned = data.type === 'signed';
        const subject = isSigned
            ? `🔒 SIGNED SLA Proposal - ${clean(data.clientName)} - ${clean(data.agreedTier || 'N/A')}`
            : `SLA Proposal for ${clean(data.clientName)} - ${clean(data.propertyName || 'N/A')}`;

        // Send email via Resend
        const sendResult = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                from: '3D TSI SLA Generator <dispatch@3dtsispecials.com>',
                to: ['agoodson@3dtsi.com'],
                reply_to: data.clientEmail,
                subject,
                html: buildProposalEmail(data),
            }),
        });

        if (!sendResult.ok) {
            const errBody = await sendResult.text();
            console.error('SLA email send failed:', sendResult.status, errBody);
            return jsonResponse({ success: false, error: 'Failed to send email. Please try again.' }, 500, request);
        }

        return jsonResponse({ success: true, message: 'Proposal email sent successfully.' }, 200, request);

    } catch (err) {
        console.error('SLA email handler error:', err);
        return jsonResponse({ success: false, error: 'An unexpected error occurred. Please try again.' }, 500, request);
    }
}

// ── OPTIONS Preflight ──
export async function onRequestOptions(context) {
    return new Response(null, { status: 204, headers: getCorsHeaders(context.request) });
}
