/* ============================================================
   3D TSI — Main Site JavaScript
   Smooth scroll, animations, mobile nav, contact form
   ============================================================ */

// ── Smooth Scroll ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});

// ── Intersection Observer (fade-in) ──
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: 0.1 });

document
    .querySelectorAll('.service-card, .approach-card, .project-card, .app-card, .card')
    .forEach(card => observer.observe(card));

// ── Mobile Nav (dropdown + close logic) ──
// Note: the open/close toggle is handled by an inline script in the HTML
// This module only handles dropdown accordions and close-on-link-tap
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {

    // Close menu when a non-dropdown link is tapped
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', (e) => {
            // If this is a dropdown parent link on mobile, toggle sub-menu
            const dropdown = link.closest('.nav-dropdown');
            const isMobile = window.innerWidth <= 968;

            if (dropdown && link === dropdown.querySelector(':scope > a') && isMobile) {
                e.preventDefault();
                // Close other open dropdowns
                navLinks.querySelectorAll('.nav-dropdown.open').forEach(d => {
                    if (d !== dropdown) d.classList.remove('open');
                });
                dropdown.classList.toggle('open');
                return;
            }

            // Otherwise close the menu
            navToggle.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.classList.remove('nav-open');
            navLinks.querySelectorAll('.nav-dropdown.open').forEach(d => d.classList.remove('open'));
        });
    });

    // Close on resize if switching to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 968) {
            navToggle.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.classList.remove('nav-open');
            navLinks.querySelectorAll('.nav-dropdown.open').forEach(d => d.classList.remove('open'));
        }
    });
}

// ── Contact Form ──
(function initContactForm() {
    const form = document.getElementById('contactForm');
    const btn = document.getElementById('submitBtn');
    const status = document.getElementById('formStatus');
    const loadField = document.getElementById('formLoadTime');

    if (!form || !btn) return;

    // Anti-spam timestamp
    if (loadField) loadField.value = Date.now();

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Collect data
        const fd = new FormData(form);
        const payload = Object.fromEntries(fd.entries());

        // Validate
        if (!payload.firstName?.trim() || !payload.lastName?.trim() || !payload.email?.trim()) {
            showMsg('Please fill in all required fields.', 'error');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
            showMsg('Please enter a valid email address.', 'error');
            return;
        }

        // Loading state
        btn.disabled = true;
        btn.innerHTML = '<span class="btn-spinner"></span> Sending...';

        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const result = await res.json();

            if (res.ok && result.success) {
                showMsg('✓ Your request has been submitted! We\'ll respond within 24 hours.', 'success');
                form.reset();
                if (loadField) loadField.value = Date.now();
            } else {
                showMsg(result.error || 'Something went wrong. Please try again or call us directly.', 'error');
            }
        } catch (err) {
            showMsg('Network error. Please check your connection and try again.', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = 'Submit Request';
        }
    });

    function showMsg(message, type) {
        if (!status) return;
        status.textContent = message;
        status.className = `form-status form-status--${type}`;
        status.style.display = 'block';
        if (type === 'success') {
            setTimeout(() => { status.style.display = 'none'; }, 8000);
        }
    }
})();
