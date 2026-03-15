/**
 * 3D TSI — CMS Content API
 * Cloudflare Pages Function
 * 
 * GET  /api/cms            → returns all editable content (public)
 * GET  /api/cms?section=X  → returns one section (public)
 * PUT  /api/cms            → update a section (requires auth)
 * 
 * Required bindings:
 *   SITE_CONTENT — KV namespace for CMS content
 *   CMS_PASSWORD — environment variable (admin password)
 */

const ALLOWED_ORIGINS = [
    'https://3dtsiservice.pages.dev',
    'https://www.3dtsi.com',
    'https://3dtsi.com',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:8788',
    'http://127.0.0.1:8788',
];

// All editable section keys
const VALID_SECTIONS = ['hero', 'about', 'testimonials', 'projects', 'contact'];

function corsHeaders(origin) {
    const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
    return {
        'Access-Control-Allow-Origin': allowed,
        'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Cache-Control': 'no-cache',
    };
}

function jsonResponse(data, status, origin) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) }
    });
}

// ── GET: Read content ──────────────────────────────────
export async function onRequestGet(context) {
    const { request, env } = context;
    const origin = request.headers.get('Origin') || '';
    const url = new URL(request.url);
    const section = url.searchParams.get('section');

    if (!env.SITE_CONTENT) {
        return jsonResponse({ content: {}, message: 'CMS not yet configured.' }, 200, origin);
    }

    try {
        if (section) {
            // Return a single section
            if (!VALID_SECTIONS.includes(section)) {
                return jsonResponse({ error: `Invalid section: ${section}` }, 400, origin);
            }
            const data = await env.SITE_CONTENT.get(`cms:${section}`, { type: 'json' });
            return jsonResponse({ section, content: data || null }, 200, origin);
        }

        // Return all sections
        const content = {};
        for (const key of VALID_SECTIONS) {
            const data = await env.SITE_CONTENT.get(`cms:${key}`, { type: 'json' });
            if (data) content[key] = data;
        }
        return jsonResponse({ content }, 200, origin);
    } catch (err) {
        console.error('CMS read error:', err);
        return jsonResponse({ error: 'Failed to load content.' }, 500, origin);
    }
}

// ── PUT: Update content (authenticated) ────────────────
export async function onRequestPut(context) {
    const { request, env } = context;
    const origin = request.headers.get('Origin') || '';

    // Auth check
    if (!env.CMS_PASSWORD) {
        return jsonResponse({ error: 'CMS password not configured.' }, 503, origin);
    }

    const authHeader = request.headers.get('Authorization') || '';
    const token = authHeader.replace('Bearer ', '').trim();

    if (!token || token !== env.CMS_PASSWORD) {
        return jsonResponse({ error: 'Unauthorized' }, 401, origin);
    }

    if (!env.SITE_CONTENT) {
        return jsonResponse({ error: 'SITE_CONTENT KV not bound.' }, 503, origin);
    }

    try {
        const body = await request.json();
        const { section, content } = body;

        if (!section || !VALID_SECTIONS.includes(section)) {
            return jsonResponse({ error: `Invalid section. Must be one of: ${VALID_SECTIONS.join(', ')}` }, 400, origin);
        }

        if (!content || typeof content !== 'object') {
            return jsonResponse({ error: 'Content must be a JSON object.' }, 400, origin);
        }

        // Add metadata
        content._updatedAt = new Date().toISOString();

        await env.SITE_CONTENT.put(`cms:${section}`, JSON.stringify(content));

        return jsonResponse({
            success: true,
            section,
            message: `Section "${section}" updated.`
        }, 200, origin);
    } catch (err) {
        console.error('CMS write error:', err);
        return jsonResponse({ error: 'Failed to save content.' }, 500, origin);
    }
}

// ── OPTIONS: CORS preflight ────────────────────────────
export async function onRequestOptions(context) {
    return new Response(null, {
        status: 204,
        headers: corsHeaders(context.request.headers.get('Origin') || '')
    });
}
