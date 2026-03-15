/* ============================================================
   Division 9 — Mobile Navigation Toggle
   Shared across all Division 9 pages with .mobile-nav-toggle
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.getElementById('mobileNavToggle');
    const nav = document.querySelector('header nav');

    if (toggleBtn && nav) {
        toggleBtn.addEventListener('click', () => {
            toggleBtn.classList.toggle('active');
            nav.classList.toggle('mobile-open');
            document.body.classList.toggle('modal-open');
        });

        // Close nav when a link is clicked
        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                toggleBtn.classList.remove('active');
                nav.classList.remove('mobile-open');
                document.body.classList.remove('modal-open');
            });
        });

        // Toggle dropdowns on mobile with tap
        nav.querySelectorAll('.nav-dropdown-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (window.innerWidth <= 768) {
                    e.preventDefault();
                    const dropdown = btn.closest('.nav-dropdown');
                    dropdown.classList.toggle('open');
                }
            });
        });
    }
});
