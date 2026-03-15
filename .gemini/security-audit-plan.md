# 🔒 3DTSI Service Website — Security Audit & Implementation Plan
## Date: February 13, 2026

---

## SEVERITY LEGEND
- 🔴 **CRITICAL** — Immediate exploitation risk, active credential/key exposure
- 🟠 **HIGH** — Significant vulnerability that could lead to data loss or compromise
- 🟡 **MEDIUM** — Defense-in-depth weakness, not immediately exploitable
- 🟢 **LOW** — Best practice improvement, minimal direct risk

---

## 🔴 CRITICAL ISSUES

### CRIT-1: Gemini API Key Hardcoded in Client-Side JavaScript (2 files)
**Files:** `js/chat-widget.js` (line 7), `division9/tech-brain.html` (line 462)
**Issue:** The Google Gemini API key `AIzaSyBE4sfkCR3MHPg885-V4-8vgFqFD56xVTY` is hardcoded in plaintext in two JavaScript files that are served directly to any browser visitor. Anyone can:
- Open DevTools → view the key
- Make unlimited API calls billed to your account
- Exhaust your quota, causing the chat widget and Tech Brain to stop working
- Potentially accumulate charges on your Google Cloud billing

**Applies to:** PC and Mobile (any browser can view source)

**Fix:** Create a **Cloudflare Pages Function** (`functions/api/gemini.js`) that acts as a server-side proxy. The API key lives only on the server as an environment variable. The client-side code calls `/api/gemini` instead of the Google API directly. This completely hides the key from all users.

---

### CRIT-2: Google Maps API Key Hardcoded in Client-Side HTML
**File:** `division9/sla.html` (line 16)
**Issue:** The Google Maps API key `AIzaSyColviDtf7rB-zCPT41_CeyERTmuRj-LFg` is exposed in the HTML source. Without HTTP referrer restrictions in Google Cloud Console, anyone can copy this key and use it for their own projects, billing against your account.

**Applies to:** PC and Mobile

**Fix:** 
1. **Immediate:** Restrict this key in Google Cloud Console → API key settings → "HTTP referrer" restriction → add `3dtsiservice.pages.dev/*` and `3dtsi.com/*`.
2. **Ideal:** Also proxy through a Cloudflare Pages Function like CRIT-1.

---

### CRIT-3: Plaintext Password Bypass in Login Functions (3 pages)
**Files:**
- `division9/certification.html` lines 952, 976 — `password === '3Dtsioncall'` and `password === 'admin123'`
- `division9/oncall.html` lines 588, 625, 705 — `password === '3Dtsioncall'` and `password === 'admin123'`

**Issue:** Even though SHA-256 hashing was implemented, these files still contain **plaintext password fallback checks** as "backward compatibility" logic. This means the old default passwords `3Dtsioncall` and `admin123` will **always** work regardless of whether a custom hash has been set. The hashing is completely bypassed by the `||` condition.

**Applies to:** PC and Mobile

**Fix:** Remove all `password === 'plaintext'` checks from every `if` condition. Only compare hashed values. If users need password resets, they can use the existing "Reset to defaults" feature (which itself should be gated behind admin authentication).

---

### CRIT-4: Default Passwords Revealed in UI Text (2 pages)
**Files:**
- `division9/certification.html` lines 1013, 1019 — Status messages display `"⚠️ Using default password (3Dtsioncall)"` and `"⚠️ Using default password (admin123)"`
- `division9/certification.html` lines 1120, 1126 — `resetAllPasswords()` function shows both defaults in `confirm()` and `alert()` dialogs
- `division9/oncall.html` line 748, 752 — `resetPassword()` displays `"admin123"` in confirm dialog and success message

**Issue:** Even users who only have page-view access (not admin) could see these messages, learning the default admin credentials. The `resetAllPasswords()` function openly prints both default passwords.

**Applies to:** PC and Mobile

**Fix:** Remove default password text from all `confirm()`, `alert()`, and status messages. Replace with generic messages like `"⚠️ Using default password — please change for security"` and `"Passwords reset to defaults. Contact your administrator for credentials."`.

---

## 🟠 HIGH ISSUES

### HIGH-1: Logo.dev API Token Exposed in HTML Source (3 files, ~27 instances)
**Files:**
- `index.html` — 24 instances of `token=pk_X-1ZO13GSgeOoUrIuJ6GMQ`
- `division9/logos.html` line 1570 — in `getLogoUrl()` function
- `division9/brand.html` lines 1887, 2021 — in template literals

**Issue:** The Logo.dev API token is embedded in every partner logo `<img>` tag. While Logo.dev public keys are designed to be client-visible, they do have rate limits. Someone could scrape your token and exhaust your quota, breaking all partner logo images on your site.

**Applies to:** PC and Mobile

**Fix:** Download all partner logos as static PNG files into a `/images/partners/` directory and reference them locally. This eliminates the external dependency, improves load times, and removes the token entirely.

---

### HIGH-2: EmailJS Public Key Exposed
**File:** `division9/sla.html` (line 46)
**Issue:** The EmailJS public key `_3rVm0SO_AvAcA2-D` is exposed. While EmailJS public keys are semi-public by design, without domain restrictions in your EmailJS dashboard, someone could use this key to send emails through your EmailJS account (spam abuse, quota exhaustion).

**Applies to:** PC and Mobile

**Fix:** In your EmailJS dashboard, restrict this public key to only work from your approved domains (`3dtsiservice.pages.dev`, `3dtsi.com`). This is a configuration-only fix — no code change needed.

---

### HIGH-3: Contact Form Missing CAPTCHA Protection
**File:** `index.html` (line 840)
**Issue:** The FormSubmit.co contact form has no `_captcha` field or honeypot. Bots can submit unlimited spam form submissions to `service@3dtsi.com`, flooding your inbox.

**Applies to:** PC and Mobile

**Fix:** Add FormSubmit.co's built-in CAPTCHA by adding `<input type="hidden" name="_captcha" value="true">` to the form. Also add a honeypot field: `<input type="text" name="_honey" style="display:none">`.

---

### HIGH-4: `dist/` Directory Tracked in Git Despite Being in `.gitignore`
**File:** `.gitignore` (line 2) vs actual git history
**Issue:** The `dist/` directory is listed in `.gitignore` but was committed to git **before** the rule was added, so git continues tracking those files. This means:
- Build artifacts (including compiled HTML with embedded hashes) are in the public GitHub repo
- Every build creates noise in git history
- The compiled files may contain stale security configurations

**Applies to:** Repository security

**Fix:** Run `git rm -r --cached dist/` to untrack the dist directory, then commit. Future builds won't be tracked. Cloudflare Pages builds from source anyway — it doesn't need pre-built dist files in the repo.

---

## 🟡 MEDIUM ISSUES

### MED-1: Default Password Hash Still Hardcoded in Source (init function)
**File:** `js/index9.js` (line 213)
**Issue:** The default Tech Portal hash `0a9bb43f16d8f2a12132bf4edd217746eab8d896b4754fd5a797ba3b192a1e84` is hardcoded. While this is a hash (not the plaintext), a determined attacker could rainbow-table or brute-force the original password since it's only 5 characters (`3Dt$1`). The hash is injected into `localStorage` on every page load if not already present.

**Applies to:** PC and Mobile

**Fix:** This is an inherent limitation of client-side auth. The immediate mitigation is to ensure the default password is changed to something stronger and longer. Long-term, consider server-side auth for sensitive portals.

---

### MED-2: `robots.txt` Missing Internal Portal Entries
**File:** `robots.txt`
**Issue:** The Certification Training Tracker (`/division9/certification.html`) is not blocked in `robots.txt`, so search engines could index it. The `debug.html` entry is stale (file was deleted).

**Applies to:** SEO/crawl exposure

**Fix:** Add `Disallow: /division9/certification.html` and remove the stale `Disallow: /division9/debug.html` line.

---

### MED-3: No Rate Limiting on AI Chat Widget API Calls
**File:** `js/chat-widget.js`
**Issue:** There's no client-side rate limiting. A user (or bot) could spam the "Send" button and make hundreds of Gemini API calls per minute, exhausting quota and potentially incurring costs. (This is partially mitigated by CRIT-1's fix — the server-side proxy can enforce rate limits.)

**Applies to:** PC and Mobile

**Fix:** Add a simple client-side cooldown (e.g., disable send button for 2 seconds after each message). The server-side proxy (CRIT-1 fix) should also add IP-based rate limiting.

---

### MED-4: Tech Brain Stores API Key Redundantly in localStorage
**File:** `division9/tech-brain.html` (line 463)
**Issue:** Line `localStorage.setItem('gemini_api_key', apiKey);` writes the hardcoded API key into localStorage on every page load. Even if the key is removed from source code, it persists in the user's browser storage.

**Applies to:** PC and Mobile

**Fix:** Remove this line entirely when implementing the server-side proxy (CRIT-1). The key should never touch the browser.

---

### MED-5: Sessions Use Only `sessionStorage` — No Server Validation
**Files:** `division9/oncall.html`, `division9/certification.html`, `division9/tech-brain.html`
**Issue:** Authentication state is stored in `sessionStorage` with simple boolean flags (`pageUnlocked = 'true'`). A user can open DevTools → Application → Session Storage and set `pageUnlocked` to `true` to bypass the login screen entirely. The Tech Brain has a slightly better time-limited token but it's still client-side only.

**Applies to:** PC and Mobile

**Fix:** This is the inherent limitation of client-side-only authentication. For truly protected content, a server-side solution (Cloudflare Access, or a Pages Function with session cookies) is needed. For the current internal-use scope, adding a note/disclaimer that this is access-gated (not security-gated) is recommended.

---

## 🟢 LOW ISSUES

### LOW-1: `console.log` Statements in Production Code
**File:** `division9/oncall.html` (line 561), `division9/tech-brain.html` (line 192)
**Issue:** Debug `console.log` statements like `'Password migrated to secure hash'` and `'Chat widget auto-switched to model:'` remain in production. While not a direct vulnerability, they reveal internal implementation details to anyone with DevTools open.

**Applies to:** PC and Mobile (DevTools)

**Fix:** Remove all `console.log` statements from production code, or guard them behind a debug flag.

---

### LOW-2: Contact Form Missing Input Validation
**File:** `index.html` (lines 840-885)
**Issue:** The contact form relies entirely on HTML `required` attributes for validation. There's no phone number format validation, message length check, or duplicate submission prevention.

**Applies to:** PC and Mobile

**Fix:** Add client-side validation (phone regex, min message length) and a submission cooldown to prevent accidental double-submits.

---

### LOW-3: Missing `rel="noopener noreferrer"` on Some External Links
**Files:** Various HTML files with `target="_blank"` links
**Issue:** Some external links with `target="_blank"` may be missing `rel="noopener noreferrer"`, which in older browsers could allow the opened page to access the `window.opener` object (tabnapping attack).

**Applies to:** PC and Mobile

**Fix:** Add `rel="noopener noreferrer"` to all `<a target="_blank">` tags. Already done on some links (e.g., index.html social links), but should be verified across all files.

---

### LOW-4: CSP Still Requires `'unsafe-inline'` for Scripts
**File:** `public/_headers` (line 6)
**Issue:** The CSP includes `script-src 'unsafe-inline'` which weakens XSS protection. This is currently required because multiple pages use `<script>` tags with inline JavaScript, `onclick` handlers, and `onkeypress` handlers.

**Applies to:** PC and Mobile

**Fix:** Long-term, migrate all inline event handlers to `addEventListener()` and move all inline scripts to external `.js` files. Then remove `'unsafe-inline'` from CSP. This is a significant refactor and lower priority.

---

## IMPLEMENTATION PRIORITY ORDER

| Priority | ID | Effort | Impact |
|----------|-----|--------|--------|
| 1 | CRIT-3 | 30 min | Removes password bypass backdoors |
| 2 | CRIT-4 | 15 min | Stops showing default passwords in UI |
| 3 | HIGH-3 | 5 min | Blocks contact form spam |
| 4 | MED-2 | 5 min | Fixes robots.txt |
| 5 | CRIT-2 | 15 min | Restricts Maps API key (Google Console) |
| 6 | HIGH-2 | 10 min | Restricts EmailJS key (dashboard only) |
| 7 | HIGH-4 | 10 min | Untracks dist from git |
| 8 | MED-4 | 5 min | Removes redundant key storage |
| 9 | LOW-1 | 10 min | Removes debug logging |
| 10 | CRIT-1 | 1-2 hrs | Proxies Gemini key server-side |
| 11 | HIGH-1 | 1-2 hrs | Replaces logo.dev with static assets |
| 12 | MED-3 | 30 min | Adds rate limiting to chat |
| 13 | LOW-2 | 20 min | Adds form validation |
| 14 | LOW-4 | 4+ hrs | Removes unsafe-inline CSP (major refactor) |
| 15 | MED-5 | 2+ hrs | Server-side auth (requires backend) |

---

## SUMMARY

| Severity | Count | Can Fix Now (Code) | Needs External Config |
|----------|-------|--------------------|-----------------------|
| 🔴 CRITICAL | 4 | 2 (CRIT-3, CRIT-4) | 2 (CRIT-1 proxy, CRIT-2 console) |
| 🟠 HIGH | 4 | 2 (HIGH-3, HIGH-4) | 2 (HIGH-1 assets, HIGH-2 dashboard) |
| 🟡 MEDIUM | 5 | 3 (MED-2, MED-3, MED-4) | 2 (MED-1, MED-5 require arch change) |
| 🟢 LOW | 4 | 3 (LOW-1, LOW-2, LOW-3) | 1 (LOW-4 is major refactor) |
| **TOTAL** | **17** | **10** | **7** |

**Recommended first action:** Fix CRIT-3 and CRIT-4 immediately — they are the most dangerous issues (plaintext password bypasses and leaked defaults) and require only simple code edits.
