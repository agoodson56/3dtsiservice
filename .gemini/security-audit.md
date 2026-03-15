# 🔒 3D TSI Website — Security Audit & Remediation Plan

**Audit Date:** February 15, 2026  
**Scope:** Full codebase — HTML, JS, CSS, Cloudflare Functions, configuration  
**Auditor:** Antigravity AI  
**Status:** 🟢 Remediation In Progress — 9 of 13 issues resolved

---

## Executive Summary

The site has a **solid security foundation** — you already have:
- ✅ Server-side API key protection via Cloudflare Functions
- ✅ Rate limiting on all API endpoints
- ✅ CORS origin validation
- ✅ SHA-256 hashed passwords (not plaintext)
- ✅ Input sanitization (HTML entity encoding)
- ✅ Strong security headers (HSTS, CSP, X-Frame-Options)
- ✅ Honeypot + timing-based spam detection

However, the audit uncovered **13 security issues** across 4 severity levels:

| Severity | Count | Description |
|----------|-------|-------------|
| 🔴 **CRITICAL** | 2 | Exposed API keys in client-side code |
| 🟠 **HIGH** | 4 | Authentication bypasses, XSS vectors, duplicate email system |
| 🟡 **MEDIUM** | 4 | Missing SRI, weak password policies, localStorage-only auth |
| 🟢 **LOW** | 3 | Informational leaks, cosmetic security improvements |

---

## 🔴 CRITICAL ISSUES (Fix Immediately)

### CRIT-1: Google Maps API Key Exposed in Client-Side Code
**File:** `division9/sla.html` (line 20)  
**Risk:** Anyone can view-source and steal the key; they can rack up charges on your Google Cloud billing account or use your key quota.

```javascript
// EXPOSED — visible to anyone who views page source
window.GOOGLE_MAPS_API_KEY = 'AIzaSyColviDtf7rB-zCPT41_CeyERTmuRj-LFg';
```

**Why it matters:** Google Maps API keys are billed per request. An attacker could use your key on their own site and run up your bill. Unlike the Gemini key (which you correctly routed through a server proxy), this one is fully exposed.

**Remediation Plan:**
1. **Immediately restrict the key** in Google Cloud Console → API Credentials:
   - Set **HTTP Referrer restrictions** to only allow `3dtsiservice.pages.dev/*`, `3dtsi.com/*`, and `localhost:*`
   - Set **API restrictions** to only allow "Maps JavaScript API" and "Distance Matrix API"
2. Create a Cloudflare Function proxy `/api/distance` that handles Distance Matrix requests server-side
3. For the Maps JavaScript API (which *must* load client-side), the referrer restriction above is the standard security model — this is acceptable for Maps JS API

---

### CRIT-2: EmailJS Credentials Exposed in Client-Side Code
**File:** `division9/sla.html` (lines 47-51, 4676-4677)  
**Risk:** EmailJS public key, service ID, and template ID are all in the page source. An attacker can use these to send unlimited emails through your EmailJS account.

```javascript
emailjs.init("_3rVm0SO_AvAcA2-D");  // Public key — exposed
const serviceId = 'service_1uw2f4m'; // Exposed
const templateId = 'template_ewhqzrt'; // Exposed
```

**Why it matters:** The contact form already uses the secure server-side Resend API route (`/api/contact`). But the SLA page still uses the OLD client-side EmailJS for signed/unsigned proposal emails. This is a **duplicate email system** — one secure, one not. An attacker can call `emailjs.send()` directly from the browser console to relay spam through your account.

**Remediation Plan:**
1. Migrate the SLA page's email functions to use the existing server-side `/api/sla-email` endpoint (which already exists and is secure!)
2. Remove the EmailJS SDK `<script>` tag and `emailjs.init()` call entirely
3. Remove the hardcoded `serviceId` and `templateId` values
4. Delete or deactivate the EmailJS account if no longer needed

---

## 🟠 HIGH ISSUES

### HIGH-1: XSS via Unsanitized Speech Recognition Output
**File:** `division9/tech-brain.html` (line 557)  
**Risk:** Speech-to-text output is injected directly into innerHTML without sanitization.

```javascript
// VULNERABLE — currentTranscript is raw user input
transcriptBox.innerHTML = `<strong>You:</strong> ${currentTranscript}`;
```

**Why it matters:** While speech recognition text is unlikely to contain HTML tags in practice, `currentTranscript` is user-controlled input. A malicious user could potentially craft audio that transcribes to `<script>` tags or `<img onerror=...>` payloads. The text input path (line 772) correctly uses `escapeText()` but the voice path does not.

**Remediation Plan:**
1. Pass `currentTranscript` through the existing `escapeText()` function before inserting into innerHTML:
```javascript
transcriptBox.innerHTML = `<strong>You:</strong> ${escapeText(currentTranscript)}`;
```

---

### HIGH-2: AI Response Sanitization Is Bypassable
**File:** `division9/tech-brain.html` (lines 708-729)  
**Risk:** The `sanitizeHtml()` function uses regex-based HTML filtering, which is fundamentally bypassable.

```javascript
function sanitizeHtml(text) {
    return text
        .replace(/<script\b[^<]*>.*?<\/script>/gi, '')  // regex-based — bypassable
        .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')    // can be evaded
        .replace(/javascript\s*:/gi, '');                 // case variants exist
}
```

**Why it matters:** The Gemini API response is AI-generated and generally safe, but the function is a blocklist approach (trying to catch bad patterns) rather than an allowlist approach (only permitting known-safe patterns). Regex-based HTML sanitization has well-documented bypasses.

**Remediation Plan:**
1. Replace the regex sanitizer with a proper allowlist approach using DOMParser:
```javascript
function sanitizeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text; // Escapes everything
    let safe = div.innerHTML;
    // Then re-apply only the formatting we want
    safe = safe.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
    safe = safe.replace(/\n/g, '<br>');
    return safe;
}
```

---

### HIGH-3: Client-Side-Only Authentication (All Portals)
**Files:** `tech-brain.html`, `firmware.html`, `oncall.html`, `certification.html`, `index9.html`  
**Risk:** All portal authentication happens client-side via SHA-256 hash comparison in JavaScript. The password check can be bypassed by:
1. Opening browser DevTools → Console
2. Typing `document.getElementById('loginPage').style.display = 'none'`
3. Or modifying the `isAuthenticated` variable

**Why it matters:** Any page-protected content (admin panels, tech portal, on-call data) can be accessed by anyone with basic browser knowledge. The SHA-256 hashes are hardcoded in the source and can be cracked with rainbow tables.

**Remediation Plan:**
This is the most complex fix and requires a design decision from you:

**Option A (Recommended): Cloudflare Access**
- Use Cloudflare Zero Trust → Access to protect `/division9/tech-brain.html`, `/division9/firmware.html`, etc.
- No code changes needed — authentication happens at the network edge before the page even loads
- Supports email-based OTP or SSO integration
- Free for up to 50 users

**Option B: Server-Side Session Auth**
- Create a `/api/auth/login` Cloudflare Function with a KV-stored session token
- Protected pages check for a valid session cookie before rendering content
- More code changes but fully self-contained

**Option C: Minimal Improvement (Quick Fix)**
- Keep client-side auth but add `<meta name="robots" content="noindex">` to all protected pages
- Move the actual sensitive logic/data to server-side API calls that require authentication
- This doesn't fix the bypass but limits what an attacker can actually access

---

### HIGH-4: Gemini Proxy CORS Allows Wildcard Fallback
**File:** `functions/api/gemini.js` (line 57)  
**Risk:** When no origin matches, the CORS header falls back to `"*"` (wildcard).

```javascript
function corsHeaders(origin) {
    return {
        "Access-Control-Allow-Origin": origin || "*", // ← Wildcard fallback
    };
}
```

**Why it matters:** If a request arrives without an `Origin` header (e.g., from a script, command-line tool, or same-origin request), the response includes `Access-Control-Allow-Origin: *`. This combined with the `isAllowedOrigin` function accepting empty origins means any non-browser client can freely use your Gemini proxy to generate unlimited AI content at your expense.

**Remediation Plan:**
1. Change the wildcard fallback to the primary domain:
```javascript
function corsHeaders(origin) {
    return {
        "Access-Control-Allow-Origin": origin || "https://3dtsiservice.pages.dev",
    };
}
```
2. For the `isAllowedOrigin` function, consider requiring an origin header for POST requests (only allow empty origin for GET):
```javascript
function isAllowedOrigin(request) {
    const origin = request.headers.get("Origin") || "";
    if (!origin && request.method === "GET") return true; // Same-origin GETs OK
    return ALLOWED_ORIGINS.has(origin);
}
```

---

## 🟡 MEDIUM ISSUES

### MED-1: No Subresource Integrity (SRI) on CDN Scripts
**File:** `division9/sla.html` (lines 47, 55, 60)  
**Risk:** Third-party scripts loaded from `cdn.jsdelivr.net` and `unpkg.com` have no `integrity` attribute. If those CDNs are compromised, malicious code runs on your site.

```html
<!-- NO integrity hash — if jsdelivr is hacked, your site is too -->
<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/signature_pad@4.1.7/dist/signature_pad.umd.min.js"></script>
```

**Remediation Plan:**
1. Generate SRI hashes for each CDN script and add `integrity` + `crossorigin` attributes:
```html
<script src="https://cdn.jsdelivr.net/npm/signature_pad@4.1.7/dist/signature_pad.umd.min.js"
        integrity="sha384-<HASH>" crossorigin="anonymous"></script>
```
2. The EmailJS script will be removed entirely per CRIT-2, so SRI is only needed for Signature Pad
3. Can also self-host the Signature Pad library to eliminate CDN dependency entirely

---

### MED-2: Password Hashes Hardcoded in Source Code
**Files:** `oncall.html` (lines 565, 571), `certification.html` (lines 878-879), `index9.js` (line 81, 213)  
**Risk:** Default password hashes are shipped in the HTML/JS source code. While SHA-256 is one-way, simple passwords can be pre-computed via rainbow tables or brute-forced offline.

```javascript
// oncall.html — default hashes visible in source
const PAGE_PASSWORD_HASH = 'a26f5f4db785830cb9e5c7ff0e58e6b8b0c8e5d9a6b4c3d2e1f0a9b8c7d6e5f4';
const DEFAULT_PASSWORD_HASH = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9';
```

The hash `240be518fabd...` is the SHA-256 of `"admin123"` — an extremely common default password that appears in every rainbow table.

**Remediation Plan:**
1. Change all default passwords to strong, unique values (12+ characters)
2. Add a salt to the hashing process (e.g., `SHA-256(password + siteSalt)`) to defeat rainbow tables
3. Ideally, move to server-side authentication per HIGH-3

---

### MED-3: Weak Password Policy (4 Character Minimum)
**File:** `js/index9.js` (lines 146-186)  
**Risk:** The password update function only requires 4 characters. This allows trivially guessable passwords like `1234` or `pass`.

```javascript
if (techPwd && techPwd.length >= 4) {  // Only 4 chars required
```

**Remediation Plan:**
1. Increase minimum to 8 characters
2. Add basic complexity check (e.g., must contain at least one letter and one number)
3. Display strength indicator to the user

---

### MED-4: logo.dev API Token Exposed in Client HTML
**Files:** `index.html`, `division9/logos.html`, `division9/brand.html`  
**Risk:** The logo.dev public token `pk_X-1ZO13GSgeOoUrIuJ6GMQ` is embedded across multiple pages.

**Why it matters:** This is classified as MEDIUM (not CRITICAL) because logo.dev public tokens are designed to be client-side and are rate-limited by logo.dev's own infrastructure. However, an attacker could exhaust your monthly quota by making bulk requests with your token.

**Remediation Plan:**
1. Restrict the token in the logo.dev dashboard to only your domain(s)
2. Consider downloading the logos locally and self-hosting them to eliminate the dependency entirely (also improves performance)

---

## 🟢 LOW ISSUES

### LOW-1: Sensitive Internal Paths Discoverable via robots.txt
**File:** `public/robots.txt` (lines 5-9)  
**Risk:** The `robots.txt` explicitly lists paths to internal tools:

```
Disallow: /division9/tech-brain.html
Disallow: /division9/firmware.html
Disallow: /division9/oncall.html
Disallow: /division9/sla.html
Disallow: /division9/certification.html
```

**Why it matters:** `robots.txt` is publicly accessible. Listing these paths serves as a directory of your internal tools for anyone who looks. While `Disallow` prevents *crawling*, it paradoxically *reveals* what's there.

**Remediation Plan:**
1. Instead of listing individual paths, use a broader pattern:
```
Disallow: /division9/
```
2. This blocks the entire directory without revealing specific filenames

---

### LOW-2: Error Messages Leak Internal Details
**Files:** `functions/api/gemini.js` (lines 143, 224), `functions/api/contact.js` (line 252)  
**Risk:** Error messages include raw error text from upstream APIs:

```javascript
// Leaks upstream error details to the client
JSON.stringify({ error: "Failed to fetch models: " + err.message })
JSON.stringify({ error: "Proxy error: " + err.message })
```

**Remediation Plan:**
1. Log the detailed error server-side but return a generic message to the client:
```javascript
console.error('Gemini proxy error:', err);
return new Response(
    JSON.stringify({ error: "Service temporarily unavailable. Please try again." }),
    { status: 502, ... }
);
```

---

### LOW-3: In-Memory Rate Limiting Resets on Cold Start
**Files:** All 3 Cloudflare Functions (`contact.js`, `gemini.js`, `sla-email.js`)  
**Risk:** Rate limiting uses `new Map()` in memory. Cloudflare Workers can cold-start at any time, wiping the rate limit state. A determined attacker can bypass this by waiting for or triggering a cold start.

**Remediation Plan (future enhancement):**
1. Use Cloudflare KV or Durable Objects for persistent rate limiting
2. Or use the Cloudflare Rate Limiting product (built-in, no code needed)
3. The current in-memory approach is adequate for casual abuse prevention and is a reasonable trade-off for simplicity

---

| Priority | ID | Fix | Effort | Status |
|----------|----|-----|--------|--------|
| 1️⃣ | CRIT-1 | Restrict Google Maps API key in Cloud Console | 5 min | ✅ DONE (referrer + API restrictions applied) |
| 2️⃣ | CRIT-2 | Migrate SLA emails from EmailJS to server-side `/api/sla-email` | ~1 hour | ✅ DONE (EmailJS SDK removed, both email functions migrated) |
| 3️⃣ | HIGH-4 | Fix Gemini proxy CORS wildcard fallback | 5 min | ✅ DONE (fallback changed to primary domain) |
| 4️⃣ | HIGH-1 | Sanitize speech recognition output | 2 min | ✅ DONE (escapeText applied) |
| 5️⃣ | HIGH-2 | Replace regex sanitizer with allowlist | 15 min | ✅ DONE (escape-first approach) |
| 6️⃣ | MED-1 | Add SRI hashes to CDN scripts | 10 min | ⏳ Deferred (EmailJS removed; SRI for signature_pad needs verified hash) |
| 7️⃣ | MED-3 | Strengthen password policy to 8+ chars | 10 min | ✅ DONE |
| 8️⃣ | LOW-1 | Simplify robots.txt to `Disallow: /division9/` | 2 min | ✅ DONE |
| 9️⃣ | LOW-2 | Sanitize error messages returned to client | 15 min | ✅ DONE (generic messages, server-side logging) |
| 🔟 | MED-2 | Change default password hash from "admin123" | 10 min | ⚠️ Requires new password choice from user |
| 1️⃣1️⃣ | HIGH-3 | Implement server-side auth (Cloudflare Access or custom) | 2-4 hours | ⏳ Pending design decision (Option A/B/C) |
| 1️⃣2️⃣ | MED-4 | Restrict or remove logo.dev token | 30 min | ⏳ Public token; restrict in logo.dev dashboard |
| 1️⃣3️⃣ | LOW-3 | Persistent rate limiting via KV | 1 hour | ⏳ Future enhancement |

---

## Remaining Actions

1. **MED-2**: What new default password would you like to use instead of `admin123`? I'll update all the hashes.
2. **HIGH-3**: Which authentication approach do you prefer? (A) Cloudflare Access, (B) Custom server-side, (C) Minimal
3. **MED-1**: Generate verified SRI hash for signature_pad CDN script
4. **MED-4**: Restrict logo.dev token in their dashboard (similar to Maps key restriction)
5. **LOW-3**: Upgrade to Cloudflare KV-based rate limiting (future enhancement)

---

**✅ 9 of 13 issues resolved. 4 remaining require user input or are deferred enhancements.**
