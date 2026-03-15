/**
 * 3D TSI — CMS Content Loader
 * Lightweight script that fetches editable content from KV
 * and injects it into elements with data-cms attributes.
 * 
 * Falls back silently to hardcoded HTML if API is unavailable.
 * Content is cached in sessionStorage for fast navigation.
 */
(function () {
    const CACHE_KEY = '3dtsi_cms_content';
    const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

    async function loadCmsContent() {
        // Check sessionStorage cache first
        try {
            const cached = sessionStorage.getItem(CACHE_KEY);
            if (cached) {
                const { content, timestamp } = JSON.parse(cached);
                if (Date.now() - timestamp < CACHE_TTL) {
                    applyContent(content);
                    return;
                }
            }
        } catch (_) { /* ignore parse errors */ }

        // Fetch from API
        try {
            const res = await fetch('/api/cms');
            if (!res.ok) return; // silent fail — keep static HTML

            const data = await res.json();
            if (!data.content || Object.keys(data.content).length === 0) return;

            // Cache it
            try {
                sessionStorage.setItem(CACHE_KEY, JSON.stringify({
                    content: data.content,
                    timestamp: Date.now()
                }));
            } catch (_) { /* storage full — proceed without cache */ }

            applyContent(data.content);
        } catch (_) {
            // API not available — static HTML stays in place
        }
    }

    function applyContent(content) {
        // Apply to all elements with data-cms="section.field" attributes
        document.querySelectorAll('[data-cms]').forEach(el => {
            const path = el.getAttribute('data-cms');
            const [section, ...fieldParts] = path.split('.');
            const field = fieldParts.join('.');

            if (!content[section]) return;

            const value = getNestedValue(content[section], field);
            if (value === undefined || value === null) return;

            // Apply the value based on element type
            if (el.tagName === 'IMG') {
                el.src = value;
            } else if (el.tagName === 'A' && field.includes('href')) {
                el.href = value;
            } else {
                el.textContent = value;
            }
        });

        // Handle repeating content (testimonials, team members, projects)
        document.querySelectorAll('[data-cms-list]').forEach(container => {
            const listKey = container.getAttribute('data-cms-list');
            const [section, listName] = listKey.split('.');

            if (!content[section] || !Array.isArray(content[section][listName])) return;

            const template = container.querySelector('[data-cms-template]');
            if (!template) return;

            const items = content[section][listName];

            // Clear existing items (except the template)
            container.querySelectorAll(':scope > :not([data-cms-template])').forEach(el => el.remove());

            items.forEach(item => {
                const clone = template.cloneNode(true);
                clone.removeAttribute('data-cms-template');
                clone.style.display = '';

                clone.querySelectorAll('[data-cms-field]').forEach(field => {
                    const key = field.getAttribute('data-cms-field');
                    if (item[key] !== undefined) {
                        field.textContent = item[key];
                    }
                });

                container.appendChild(clone);
            });

            // Hide template
            template.style.display = 'none';
        });
    }

    function getNestedValue(obj, path) {
        return path.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj);
    }

    // Run after DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadCmsContent);
    } else {
        loadCmsContent();
    }
})();
