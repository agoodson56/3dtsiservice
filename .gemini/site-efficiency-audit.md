# 🔍 3D TSI Website — Efficiency Audit
> **Date:** February 14, 2026  
> **Project Size:** 70.6 MB (145 files, excluding node_modules/.git)  
> **Pages:** 34 HTML files

---

## 🔴 CRITICAL — Immediate Action

### Issue 1: Duplicate Source Files (js/ vs public/js/)
- `js/index9.js` (22,966 B) ← identical copy → `public/js/index9.js` (22,966 B)
- `js/service-blueprint.js` (470 B) ← identical → `public/js/service-blueprint.js` (470 B)
- `js/why3d.js` (312 B) ← identical → `public/js/why3d.js` (312 B)
- `js/main.js` (3,903 B) ≠ `public/js/main.js` (1,632 B) — **DIFFERENT FILES!**
- **Risk:** Edits to one copy don't propagate. `js/main.js` has security fixes that `public/js/main.js` may not.
- **Fix:** Delete `public/js/` folder entirely. Vite serves from `/js/` during dev and bundles from source.

### Issue 2: `dist/` Folder Still on Disk (35.2 MB)
- `.gitignore` correctly excludes `dist/`, but it's still sitting on disk at 35.2 MB.
- Contains a full copy of every file including 19 MB video and 12 MB audio.
- Cloudflare Pages runs `vite build` on deploy — it generates its own dist.
- **Fix:** Delete local `dist/` folder. It serves no purpose locally.

### Issue 3: Dual `robots.txt` Files (conflicting!)
- Root `robots.txt` (309 B) — blocks internal Division 9 pages ✅
- `public/robots.txt` (80 B) — allows everything, no blocks ❌
- **Risk:** During Vite build, `public/robots.txt` may overwrite root. Only one should exist.
- **Fix:** Keep root version (has Disallow rules). Delete `public/robots.txt`.

### Issue 4: Dual `sitemap.xml` Files (mismatched)
- Root `sitemap.xml` (2,734 B) — shorter version
- `public/sitemap.xml` (4,511 B) — more complete version
- **Fix:** Keep `public/sitemap.xml` (more complete). Delete root `sitemap.xml`.

---

## 🟡 HIGH — Performance & Architecture

### Issue 5: Company Logo Loaded from Old WordPress Server
- **Every page** loads the logo from `https://www.3dtsi.com/wp-content/uploads/2021/01/logo-default.png`
- If old site goes offline, the logo disappears across the entire new site!
- Also affects: favicon, OG Image, Twitter Card image, JSON-LD schema
- **20+ Division 9 pages** also reference this URL
- **Fix:** Download logo to `/images/logo.png`, update all references.

### Issue 6: 15 Division 9 Pages Use Massive Inline `<style>` Blocks
- Total inline CSS across Division 9: ~300 KB
- Examples: `brand.html` (38 KB), `government.html` (38 KB), `logos.html` (34 KB), `sla.html` (34 KB)
- Only 7 of 22 Division 9 pages use external CSS files
- **Impact:** CSS can't be cached between pages. Every page re-downloads the same styling patterns.
- **Fix (future):** Extract common Division 9 inline styles to `css/division9.css` incrementally.

### Issue 7: 31 MB of Media Files in Source
- `division9/3D_Tech_Service_Case_Study.mp4` — 19.3 MB
- `division9/strategy.mp3` — 12.0 MB
- `division9/info.jpg` — 920 KB
- **Impact:** Bloats git repo, slows clones, builds, and deploys.
- **Fix (future):** Move media to external CDN (Cloudflare R2, S3) and reference by URL.

### Issue 8: Partner Logos Use External API (Logo.dev)
- 12 partner logos loaded from `img.logo.dev` with API token exposed
- Token: `pk_X-1ZO13GSgeOoUrIuJ6GMQ`
- **Risk:** If Logo.dev rate-limits or goes down, partner section breaks.
- **Fix (future):** Download logo images locally, serve from `/images/partners/`.

---

## 🟢 MODERATE — Cleanup & Organization

### Issue 9: Extra Report Files in Root (not for deployment)
- `SITE-COMPARISON-REPORT.html` (33 KB) — internal report
- `SITE-COMPARISON-REPORT.md` (16 KB) — internal report
- `CREDENTIALS.md` — already gitignored ✅
- `fix-all.ps1` — already gitignored ✅
- **Fix:** Move reports to `.gemini/` directory. Vite will try to process root HTML files.

### Issue 10: `division9/text.txt` — Orphan File
- 1,536 bytes, unclear purpose (likely dev notes)
- **Fix:** Review and delete if not needed.

### Issue 11: `public/_headers` Duplicate
- `public/_headers` (625 B) — security headers config
- `dist/_headers` (625 B) — exact copy (but dist is gitignored)
- This is **correct behavior** — Vite copies `public/` to `dist/` on build.
- **Status:** ✅ OK — no action needed.

### Issue 12: Missing Favicon & PWA Assets
- No `favicon.ico` or `/images/logo.png` in the project
- No `manifest.json` or PWA support
- No `apple-touch-icon`
- **Fix (future):** Add local favicon from the company logo.

---

## ✅ WORKING CORRECTLY

| Item | Status |
|------|--------|
| CSS Architecture (variables → base → components → layout → pages) | ✅ Clean |
| Shared CSS pattern (shared.css imported by both base.css and division9.css) | ✅ Good |
| Vite multi-page config (46 lines, all pages registered) | ✅ Complete |
| Cloudflare Functions (api/contact.js, api/gemini.js, api/sla-email.js) | ✅ Clean |
| Security headers (public/_headers) | ✅ Hardened |
| .gitignore (node_modules, dist, credentials, scripts) | ✅ Correct |
| No staging domain references (threedtsistage) leaked | ✅ Clean |
| Service pages use consistent CSS loading pattern | ✅ Standardized |
| JSON-LD structured data on main page | ✅ Complete |

---

## 📋 REMEDIATION PLAN (Prioritized)

| # | Fix | Impact | Effort | Files Changed |
|---|-----|--------|--------|---------------|
| 1 | Delete `public/js/` (duplicate JS files) | High | 1 min | delete 4 files |
| 2 | Delete local `dist/` folder (35 MB waste) | High | 1 min | delete folder |
| 3 | Consolidate robots.txt (keep root, delete public/) | High | 1 min | delete 1 file |
| 4 | Consolidate sitemap.xml (keep public/, delete root) | Medium | 1 min | delete 1 file |
| 5 | Move SITE-COMPARISON reports to .gemini/ | Medium | 1 min | move 2 files |
| 6 | Download company logo locally | High | 5 min | update 30+ refs |
| 7 | Delete division9/text.txt | Low | 1 min | delete 1 file |
