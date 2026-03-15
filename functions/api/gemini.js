/* ============================================================
   Cloudflare Pages Function — Gemini API Proxy
   
   Secures the Gemini API key server-side. Clients call this
   endpoint instead of Google directly; the key is never exposed.
   
   Environment Variable Required:
     GEMINI_API_KEY — set in Cloudflare Dashboard → Pages → Settings → Environment Variables
   
   Endpoints:
     POST /api/gemini  — proxies generateContent requests
       Body: { model: "gemini-2.0-flash", payload: { ... } }
       
     GET  /api/gemini?action=models  — lists available Gemini models
   ============================================================ */

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";

// Simple in-memory rate limiter (per-isolate, resets on cold start)
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 30;  // max 30 requests per minute per IP

function isRateLimited(ip) {
    const now = Date.now();
    const entry = rateLimitMap.get(ip);

    if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
        rateLimitMap.set(ip, { windowStart: now, count: 1 });
        return false;
    }

    entry.count++;
    if (entry.count > RATE_LIMIT_MAX_REQUESTS) {
        return true;
    }
    return false;
}

// Periodically clean up stale entries (every 100 calls)
let cleanupCounter = 0;
function maybeCleanup() {
    cleanupCounter++;
    if (cleanupCounter % 100 === 0) {
        const now = Date.now();
        for (const [ip, entry] of rateLimitMap) {
            if (now - entry.windowStart > RATE_LIMIT_WINDOW_MS * 2) {
                rateLimitMap.delete(ip);
            }
        }
    }
}

// CORS headers for the response
function corsHeaders(origin) {
    return {
        "Access-Control-Allow-Origin": origin || "https://3dtsiservice.pages.dev",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
    };
}

// Validate that the request origin is from our own domain (exact match)
const ALLOWED_ORIGINS = new Set([
    "https://3dtsiservice.pages.dev",
    "https://www.3dtsi.com",
    "https://3dtsi.com",
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
]);

function isAllowedOrigin(request) {
    const origin = request.headers.get("Origin") || "";
    // Allow requests with no Origin header (same-origin, server-side)
    if (!origin) return true;
    return ALLOWED_ORIGINS.has(origin);
}

// Handle OPTIONS preflight
export async function onRequestOptions(context) {
    return new Response(null, {
        status: 204,
        headers: corsHeaders(context.request.headers.get("Origin")),
    });
}

// GET /api/gemini?action=models — List available models
export async function onRequestGet(context) {
    const { request, env } = context;

    // Origin validation
    if (!isAllowedOrigin(request)) {
        return new Response(
            JSON.stringify({ error: "Forbidden" }),
            { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }

    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) {
        return new Response(
            JSON.stringify({ error: "API key not configured on server" }),
            { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }

    const clientIP = request.headers.get("CF-Connecting-IP") || "unknown";
    maybeCleanup();
    if (isRateLimited(clientIP)) {
        return new Response(
            JSON.stringify({ error: "Rate limit exceeded. Please wait a moment." }),
            { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }

    const url = new URL(request.url);
    const action = url.searchParams.get("action");

    if (action !== "models") {
        return new Response(
            JSON.stringify({ error: "Invalid action. Use ?action=models" }),
            { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }

    try {
        const geminiUrl = `${GEMINI_BASE}/models?key=${apiKey}`;
        const geminiRes = await fetch(geminiUrl);
        const data = await geminiRes.json();

        return new Response(JSON.stringify(data), {
            status: geminiRes.status,
            headers: {
                "Content-Type": "application/json",
                ...corsHeaders(request.headers.get("Origin")),
            },
        });
    } catch (err) {
        console.error('Model fetch error:', err);
        return new Response(
            JSON.stringify({ error: "Service temporarily unavailable. Please try again." }),
            { status: 502, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }
}

// POST /api/gemini — Proxy generateContent requests
export async function onRequestPost(context) {
    const { request, env } = context;

    // Origin validation
    if (!isAllowedOrigin(request)) {
        return new Response(
            JSON.stringify({ error: "Forbidden" }),
            { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }

    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) {
        return new Response(
            JSON.stringify({ error: "API key not configured on server" }),
            { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }

    const clientIP = request.headers.get("CF-Connecting-IP") || "unknown";
    maybeCleanup();
    if (isRateLimited(clientIP)) {
        return new Response(
            JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
            { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return new Response(
            JSON.stringify({ error: "Invalid JSON body" }),
            { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }

    const { model, payload } = body;

    if (!model || !payload) {
        return new Response(
            JSON.stringify({ error: "Missing required fields: model, payload" }),
            { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }

    // Validate model name (prevent injection)
    if (!/^[a-zA-Z0-9._-]+$/.test(model)) {
        return new Response(
            JSON.stringify({ error: "Invalid model name" }),
            { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }

    try {
        const geminiUrl = `${GEMINI_BASE}/models/${model}:generateContent?key=${apiKey}`;

        const geminiRes = await fetch(geminiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const data = await geminiRes.json();

        return new Response(JSON.stringify(data), {
            status: geminiRes.status,
            headers: {
                "Content-Type": "application/json",
                ...corsHeaders(request.headers.get("Origin")),
            },
        });
    } catch (err) {
        console.error('Gemini proxy error:', err);
        return new Response(
            JSON.stringify({ error: "Service temporarily unavailable. Please try again." }),
            { status: 502, headers: { "Content-Type": "application/json", ...corsHeaders(request.headers.get("Origin")) } }
        );
    }
}
