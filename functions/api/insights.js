/**
 * 3D TSI — Industry Insights API
 * GET /api/insights — returns current articles from KV
 * 
 * Required KV binding: INSIGHTS
 */

const ALLOWED_ORIGINS = [
    'https://3dtsiservice.pages.dev',
    'https://www.3dtsi.com',
    'https://3dtsi.com',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
];

function corsHeaders(origin) {
    const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
    return {
        'Access-Control-Allow-Origin': allowed,
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
    };
}

export async function onRequestGet(context) {
    const { request, env } = context;
    const origin = request.headers.get('Origin') || '';

    // Check if KV is bound
    if (!env.INSIGHTS) {
        return new Response(JSON.stringify({
            articles: [],
            message: 'Insights system not yet configured.'
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) }
        });
    }

    try {
        // List all keys with the "article:" prefix
        const list = await env.INSIGHTS.list({ prefix: 'article:' });

        // Fetch all articles
        const articles = [];
        for (const key of list.keys) {
            const data = await env.INSIGHTS.get(key.name, { type: 'json' });
            if (data) articles.push(data);
        }

        // Sort by date, newest first
        articles.sort((a, b) => new Date(b.date) - new Date(a.date));

        return new Response(JSON.stringify({ articles }), {
            status: 200,
            headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) }
        });
    } catch (err) {
        console.error('Insights fetch error:', err);
        return new Response(JSON.stringify({
            articles: [],
            error: 'Unable to load insights.'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) }
        });
    }
}

export async function onRequestOptions(context) {
    return new Response(null, {
        status: 204,
        headers: corsHeaders(context.request.headers.get('Origin') || '')
    });
}
