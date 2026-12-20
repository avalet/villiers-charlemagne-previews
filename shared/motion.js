// Subtle scroll-reveal & interactive glass motion
(function () {
  function initMotion() {
    const els = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    els.forEach(el => obs.observe(el));
  }

  window.addEventListener('preview-unlocked', initMotion);
  document.addEventListener('DOMContentLoaded', () => {
    if (!document.body.classList.contains('gate-locked')) {
      initMotion();
    }
  });
})();
