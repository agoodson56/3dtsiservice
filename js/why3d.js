/* why3d.js — Metrics rotation animation */
const metrics = document.querySelectorAll('.metric');
let activeIndex = 0;

setInterval(() => {
    metrics.forEach(m => m.classList.remove('active'));
    activeIndex = (activeIndex + 1) % metrics.length;
    metrics[activeIndex].classList.add('active');
}, 3000);
