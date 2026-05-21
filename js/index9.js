/* ============================================================
   Division 9 — Specials Portal (index9.html)
   Service cards, admin panel, countdown, filtering, passwords
   ============================================================ */

const defaultServices = [
    { id: '1', name: 'Service Contract Generator', category: 'Service Contract Generator', description: 'Streamlined contract creation for service agreements. Generate professional documentation in minutes.', url: 'sla.html', icon: 'document' },
    { id: '2', name: 'Service Ticket Input Portal', category: 'Service Ticket Input Portal', description: 'Simple online portal allowing non-contract clients to create service tickets, submit issue details, upload files, and instantly notify support, improving communication, response speed, and overall service experience.', url: 'customer.html', icon: 'portal' },
    { id: '3', name: 'Enterprise Support Portal', category: 'Enterprise Support Portal', description: 'A secure, streamlined service gateway providing priority support, ticket creation, and system insights exclusively for customers covered under an active 3D Service Contract.', url: 'customer.html', icon: 'portal' },
    { id: '4', name: 'Firmware & Licensing Status', category: 'Firmware & Licensing', description: 'Monitor equipment firmware versions and license compliance across your infrastructure.', url: 'firmware.html', icon: 'firmware' },
    { id: '5', name: 'Upcoming Tech Certifications', category: 'Tech Certifications', description: 'Professional development opportunities and certification programs for your team.', url: 'certification.html', icon: 'certification' },
    { id: '7', name: 'Why 3D Technology Services', category: 'Why 3D', description: 'Discover what sets us apart. Learn about our commitment to excellence, innovation, and client success.', url: 'why3d.html', icon: 'why3d' },
    {
        id: '8', name: 'Case Studies with Metrics', category: 'Case Studies with Metrics', description: 'In-depth service case studies showcasing measurable results, proven ROI, and real customer outcomes achieved through 3DTSI\'s national maintenance, monitoring, and support solutions.', url: 'case.html', icon: 'casestudy'
    },
    { id: '9', name: 'Enterprise Client Logos', category: 'Enterprise Client Logos', description: 'Showcasing nationally recognized enterprise clients that trust 3DTSI for critical systems, service excellence, advanced support, and long-term technology partnership.', url: 'logos.html', icon: 'enterprise' },
    { id: '10', name: 'ROI Calculator', category: 'ROI Calculator', description: 'Access verified SOC 2 and compliance documents demonstrating 3DTSI\'s commitment to security, data protection, operational integrity, and industry-standard governance for enterprise clients.', url: 'roi.html', icon: 'calculator' },
    { id: '11', name: 'Government Experience', category: 'Government Experience', description: 'Extensive government project experience showcasing secure system deployments, compliance expertise, reliable service delivery, and proven performance across federal, state, and municipal agencies.', url: 'government.html', icon: 'government' },
    {
        id: '12', name: 'Brand Authority & Trust', category: 'Brand Authority & Trust', description: 'Demonstrating 3DTSI\'s proven reputation through certifications, customer testimonials, industry partnerships, and consistent performance that builds long-term enterprise trust and confidence.', url: 'brand.html', icon: 'trust'
    },
    { id: '13', name: '3D Specials & Promotions', category: '3D Specials', description: 'Exclusive limited-time offers on security systems, cabling, and technology solutions.', url: 'no-specials.html', icon: 'star' },
    { id: '14', name: '3D Service Podcast', category: 'Internal Audio', description: '3D Service strategy podcast, the new 3D way!', url: 'podcast.html', icon: 'star' },
    { id: '15', name: '3D Technician Portal', category: 'Technical Support', description: 'Secure access to AI-powered diagnostics, field Q&A, and technical resources. Authorized personnel only.', url: 'tech-brain.html', icon: 'firmware' },
    { id: '16', name: 'Service Department Blueprint', category: 'Service Excellence', description: 'Comprehensive framework for delivering world-class technology service: customer expectations, 5 pillars of excellence, key metrics, and the customer journey.', url: 'service-blueprint.html', icon: 'blueprint' }
];

const icons = {
    why3d: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    document: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    oncall: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
    portal: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"/>',
    firmware: '<rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>',
    certification: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    casestudy: '<path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="8"/><rect x="12" y="6" width="3" height="12"/><rect x="17" y="13" width="3" height="5"/>',
    enterprise: '<path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9v.01"/><path d="M9 12v.01"/><path d="M9 15v.01"/><path d="M9 18v.01"/>',
    calculator: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    government: '<path d="M3 21h18"/><path d="M4 21V10l8-7 8 7v11"/><path d="M9 21v-8h6v8"/><path d="M3 10h18"/><rect x="10" y="3" width="4" height="3"/>',
    trust: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    blueprint: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    default: '<circle cx="12" cy="12" r="10"/>'
};

let services = [], activeFilter = 'all', searchQuery = '', isAuthenticated = false;

const servicesGrid = document.getElementById('servicesGrid');
const categoryFilters = document.getElementById('categoryFilters');
const searchInput = document.getElementById('searchInput');
const adminToggle = document.getElementById('adminToggle');
const loginModal = document.getElementById('loginModal');
const adminModal = document.getElementById('adminModal');
const loginForm = document.getElementById('loginForm');
const adminForm = document.getElementById('adminForm');
const adminList = document.getElementById('adminList');
const toast = document.getElementById('toast');
const loadingScreen = document.getElementById('loadingScreen');

const setPassword = pwd => localStorage.setItem('adminPassword', pwd);
const loadServices = () => { try { const s = localStorage.getItem('services_v11'); const parsed = s ? JSON.parse(s) : null; services = (parsed && parsed.length) ? parsed : [...defaultServices]; } catch (e) { services = [...defaultServices]; } };
const saveServices = () => localStorage.setItem('services_v11', JSON.stringify(services));
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);
const getIcon = name => icons[name] || icons.default;

// Security Service: SHA-256 Hashing & XSS Prevention
const escapeHtml = (unsafe) => {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

async function verifyPassword(input) {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex === '4d592d6fb08046f1d05d1b8c44f20108c6a809285d5e88cc225daee18e6db29e';
}

// Brute-force protection
let loginAttempts = 0;
let lockoutUntil = 0;

function renderServices() {
    const filtered = services.filter(s => (activeFilter === 'all' || s.category === activeFilter) && (s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase())));
    if (!filtered.length) { servicesGrid.innerHTML = '<div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg><h3>No Services Found</h3><p>Try adjusting your search or filter.</p></div>'; return; }
    servicesGrid.innerHTML = filtered.map((s, i) => `<a href="${escapeHtml(s.url)}" data-url="${escapeHtml(s.url)}" class="service-card" style="transition-delay:${i * 0.08}s;text-decoration:none;color:inherit;display:block;cursor:pointer"><div class="card-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor">${getIcon(s.icon)}</svg></div><span class="card-category">${escapeHtml(s.category)}</span><h3 class="card-title">${escapeHtml(s.name)}</h3><p class="card-description">${escapeHtml(s.description)}</p><span class="card-link">Learn More <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg></span></a>`).join('');
    // Explicit JS-driven navigation as a fallback if the <a> default action is blocked by anything
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const url = card.dataset.url;
            if (!url) return;
            // Let modifier-clicks (open in new tab, etc.) work normally
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
            e.preventDefault();
            window.location.href = url;
        });
    });
    setTimeout(() => document.querySelectorAll('.service-card').forEach((c, i) => setTimeout(() => c.classList.add('visible'), i * 80)), 100);
}

function renderCategoryFilters() {
    const cats = ['all', ...new Set(services.map(s => s.category))];
    categoryFilters.innerHTML = cats.map(c => {
        if (c === 'all') {
            return `<button type="button" class="filter-btn ${activeFilter === c ? 'active' : ''}" data-category="${c}">All Services</button>`;
        }
        const svc = services.find(s => s.category === c);
        const url = svc ? svc.url : '#';
        return `<a href="${escapeHtml(url)}" class="filter-btn ${activeFilter === c ? 'active' : ''}" data-category="${c}">${escapeHtml(c)}</a>`;
    }).join('');
}

function renderAdminList() {
    adminList.innerHTML = services.map(s => `<div class="admin-item"><div class="admin-item-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor">${getIcon(s.icon)}</svg></div><div class="admin-item-content"><div class="admin-item-title">${s.name}</div><div class="admin-item-category">${s.category}</div></div><div class="admin-item-actions"><button class="admin-item-btn edit-btn" data-id="${s.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button><button class="admin-item-btn delete delete-btn" data-id="${s.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button></div></div>`).join('');
}

function animateCounters() {
    const sc = document.getElementById('serviceCount'), cc = document.getElementById('categoryCount');
    const cats = new Set(services.map(s => s.category)).size;
    const animate = (el, end) => { let start = null; const step = t => { if (!start) start = t; const p = Math.min((t - start) / 1200, 1); el.textContent = Math.floor(p * end); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    animate(sc, services.length); animate(cc, cats);
}

function updateCountdown() {
    const now = new Date(), end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59), diff = end - now;
    const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
    document.getElementById('countdown-days').textContent = String(d).padStart(2, '0');
    document.getElementById('countdown-hours').textContent = String(h).padStart(2, '0');
    document.getElementById('countdown-minutes').textContent = String(m).padStart(2, '0');
    document.getElementById('countdown-seconds').textContent = String(s).padStart(2, '0');
}

const showToast = msg => { document.getElementById('toastMessage').textContent = msg; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 3000); };
const showLoginModal = () => loginModal.classList.add('active');
const hideLoginModal = () => { loginModal.classList.remove('active'); loginForm.reset(); document.getElementById('loginError').classList.remove('show'); };
const showAdminModal = () => { adminModal.classList.add('active'); renderAdminList(); };
const hideAdminModal = () => { adminModal.classList.remove('active'); resetForm(); };
const resetForm = () => { adminForm.reset(); document.getElementById('editingId').value = ''; document.getElementById('submitBtn').textContent = 'Add Service'; };

/* Multi-Portal Password Management - Global function for onclick handler */
async function updateAllPasswords() {
    const techPwd = document.getElementById('newTechPassword').value;
    const firmwarePwd = document.getElementById('newFirmwarePassword').value;
    const certPwd = document.getElementById('newCertPassword').value;
    const certAdminPwd = document.getElementById('newCertAdminPassword').value;

    let updated = [];

    // Helper to hash passwords (for Tech Brain and Firmware which use SHA-256)
    async function hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // Tech Brain Portal (SHA-256 hash)
    if (techPwd && techPwd.length >= 8) {
        const hash = await hashPassword(techPwd);
        localStorage.setItem('tech_portal_hash', hash);
        updated.push('Tech Brain');
    } else if (techPwd && techPwd.length < 8) {
        document.getElementById('passwordError').textContent = 'Tech Brain password needs at least 8 characters.';
        document.getElementById('passwordError').classList.add('show');
        return;
    }

    // Firmware Portal (SHA-256 hash)
    if (firmwarePwd && firmwarePwd.length >= 8) {
        const hash = await hashPassword(firmwarePwd);
        localStorage.setItem('firmware_portal_hash', hash);
        updated.push('Firmware');
    } else if (firmwarePwd && firmwarePwd.length < 8) {
        document.getElementById('passwordError').textContent = 'Firmware password needs at least 8 characters.';
        document.getElementById('passwordError').classList.add('show');
        return;
    }

    // Certification Portal - Page Access (SHA-256 hash)
    if (certPwd && certPwd.length >= 8) {
        const certHash = await hashPassword(certPwd);
        localStorage.setItem('pagePassword', certHash);
        updated.push('Cert Page');
    } else if (certPwd && certPwd.length < 8) {
        document.getElementById('passwordError').textContent = 'Certification page password needs at least 8 characters.';
        document.getElementById('passwordError').classList.add('show');
        return;
    }

    // Certification Portal - Admin Access (SHA-256 hash)
    if (certAdminPwd && certAdminPwd.length >= 8) {
        const adminHash = await hashPassword(certAdminPwd);
        localStorage.setItem('adminPassword', adminHash);
        updated.push('Cert Admin');
    } else if (certAdminPwd && certAdminPwd.length < 8) {
        document.getElementById('passwordError').textContent = 'Certification admin password needs at least 8 characters.';
        document.getElementById('passwordError').classList.add('show');
        return;
    }

    // Show result
    if (updated.length > 0) {
        document.getElementById('passwordError').classList.remove('show');
        document.getElementById('passwordSuccess').classList.add('show');
        document.getElementById('toastMessage').textContent = 'Updated: ' + updated.join(', ');
        document.getElementById('toast').classList.add('show');
        setTimeout(() => document.getElementById('toast').classList.remove('show'), 3000);
        setTimeout(() => document.getElementById('passwordSuccess').classList.remove('show'), 3000);

        // Clear fields
        document.getElementById('newTechPassword').value = '';
        document.getElementById('newFirmwarePassword').value = '';
        document.getElementById('newCertPassword').value = '';
        document.getElementById('newCertAdminPassword').value = '';
    } else {
        document.getElementById('passwordError').textContent = 'Enter at least one new password to update.';
        document.getElementById('passwordError').classList.add('show');
    }
}
window.updateAllPasswords = updateAllPasswords;

function init() {
    // Initialize Tech Portal Hash if missing
    if (!localStorage.getItem('tech_portal_hash')) {
        localStorage.setItem('tech_portal_hash', '0a9bb43f16d8f2a12132bf4edd217746eab8d896b4754fd5a797ba3b192a1e84');
    }

    loadServices(); renderServices(); renderCategoryFilters(); animateCounters(); updateCountdown(); setInterval(updateCountdown, 1000);
    setTimeout(() => loadingScreen.classList.add('hidden'), 800);

    searchInput.addEventListener('input', e => { searchQuery = e.target.value; renderServices(); });
    categoryFilters.addEventListener('click', e => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;
        // <a class="filter-btn"> navigates naturally — don't interfere
        if (btn.tagName === 'A') return;
        activeFilter = btn.dataset.category;
        renderCategoryFilters();
        renderServices();
    });
    adminToggle.addEventListener('click', () => isAuthenticated ? showAdminModal() : showLoginModal());
    document.getElementById('closeLogin').addEventListener('click', hideLoginModal);
    document.getElementById('closeAdmin').addEventListener('click', hideAdminModal);

    document.querySelectorAll('.admin-tab').forEach(tab => tab.addEventListener('click', () => {
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(`${tab.dataset.tab}Tab`).classList.add('active');
    }));

    loginForm.addEventListener('submit', async e => {
        e.preventDefault();
        const now = Date.now();
        if (now < lockoutUntil) {
            const secs = Math.ceil((lockoutUntil - now) / 1000);
            document.getElementById('loginError').textContent = `Too many attempts. Try again in ${secs}s.`;
            document.getElementById('loginError').classList.add('show');
            return;
        }
        const input = document.getElementById('loginPassword').value;
        if (await verifyPassword(input)) { loginAttempts = 0; isAuthenticated = true; hideLoginModal(); showAdminModal(); showToast('Welcome, Administrator'); }
        else {
            loginAttempts++;
            if (loginAttempts >= 5) { lockoutUntil = Date.now() + 300000; document.getElementById('loginError').textContent = 'Too many attempts. Locked for 5 minutes.'; }
            else { document.getElementById('loginError').textContent = `Incorrect password. ${5 - loginAttempts} attempts remaining.`; }
            document.getElementById('loginError').classList.add('show');
        }
    });

    adminForm.addEventListener('submit', e => {
        e.preventDefault();
        const id = document.getElementById('editingId').value;
        const url = document.getElementById('serviceUrl').value;
        // Validate URL: only allow relative paths or trusted domains
        const isRelative = !url.includes('://') && !url.startsWith('//');
        const isTrusted = /^https?:\/\/([\w.-]*\.)?3dtsi(service)?\.com/i.test(url) || /^https?:\/\/([\w.-]*\.)?3dtsiservice\.pages\.dev/i.test(url);
        if (!isRelative && !isTrusted) { showToast('Error: Only relative URLs or 3dtsi.com links allowed.'); return; }
        const data = { id: id || generateId(), name: document.getElementById('serviceName').value, category: document.getElementById('serviceCategory').value, description: document.getElementById('serviceDescription').value, url: url, icon: document.getElementById('serviceIcon').value || 'default' };
        if (id) { const idx = services.findIndex(s => s.id === id); if (idx !== -1) { services[idx] = data; showToast('Service updated'); } }
        else { services.push(data); showToast('Service added'); }
        saveServices(); renderServices(); renderCategoryFilters(); renderAdminList(); animateCounters(); resetForm();
    });

    document.getElementById('cancelEdit').addEventListener('click', resetForm);

    adminList.addEventListener('click', e => {
        const editBtn = e.target.closest('.edit-btn'), delBtn = e.target.closest('.delete-btn');
        if (editBtn) {
            const s = services.find(x => x.id === editBtn.dataset.id);
            if (s) { document.getElementById('serviceName').value = s.name; document.getElementById('serviceCategory').value = s.category; document.getElementById('serviceDescription').value = s.description; document.getElementById('serviceUrl').value = s.url; document.getElementById('serviceIcon').value = s.icon; document.getElementById('editingId').value = s.id; document.getElementById('submitBtn').textContent = 'Update Service'; document.querySelector('[data-tab="services"]').click(); }
        }
        if (delBtn && confirm('Delete this service?')) { services = services.filter(x => x.id !== delBtn.dataset.id); saveServices(); renderServices(); renderCategoryFilters(); renderAdminList(); animateCounters(); showToast('Service deleted'); }
    });

    document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (adminModal.classList.contains('active')) hideAdminModal(); if (loginModal.classList.contains('active')) hideLoginModal(); } });
    loginModal.addEventListener('click', e => { if (e.target === loginModal) hideLoginModal(); });
    adminModal.addEventListener('click', e => { if (e.target === adminModal) hideAdminModal(); });
}

init();
