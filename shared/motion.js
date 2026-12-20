// 2027 Motion Engine: Progress Hairline, Curtain Reveals, Specular Buttons & Lightbox
(function () {
  let initialized = false;

  function initScrollProgress() {
    if (document.getElementById('scroll-progress')) return;
    const bar = document.createElement('div');
    bar.id = 'scroll-progress';
    document.body.appendChild(bar);

    function update() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct.toFixed(2) + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  function revealVisibleNow(els) {
    const vh = window.innerHeight || 900;
    els.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.05) {
        el.classList.add('is-visible');
      }
    });
  }

  function initReveals() {
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!els.length) return;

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
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    els.forEach(el => obs.observe(el));

    // Guarantee above-the-fold items never stick at opacity: 0
    requestAnimationFrame(() => revealVisibleNow(els));
    setTimeout(() => revealVisibleNow(els), 420);
  }

  function initSpecularButtons() {
    document.querySelectorAll('.spec-btn').forEach(btn => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        btn.style.setProperty('--mx', x.toFixed(1) + '%');
        btn.style.setProperty('--my', y.toFixed(1) + '%');
      });
    });
  }

  function initLightbox() {
    const triggers = Array.from(document.querySelectorAll('[data-lightbox]'));
    if (!triggers.length || document.getElementById('arch-lightbox')) return;

    const items = triggers.map(el => {
      const src = el.getAttribute('data-lightbox') || el.getAttribute('href') || (el.querySelector('img') && el.querySelector('img').currentSrc) || (el.querySelector('img') && el.querySelector('img').src);
      return { src, el };
    });

    const lb = document.createElement('div');
    lb.id = 'arch-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = `
      <button type="button" class="lb-btn lb-close" aria-label="Fermer">&times;</button>
      <button type="button" class="lb-btn lb-prev" aria-label="Précédent">&#8249;</button>
      <img src="" alt="">
      <button type="button" class="lb-btn lb-next" aria-label="Suivant">&#8250;</button>
      <div class="lb-counter"></div>
    `;
    document.body.appendChild(lb);

    const img = lb.querySelector('img');
    const counter = lb.querySelector('.lb-counter');
    const prevBtn = lb.querySelector('.lb-prev');
    const nextBtn = lb.querySelector('.lb-next');
    let idx = 0;

    function show(i) {
      idx = (i + items.length) % items.length;
      img.src = items[idx].src;
      counter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
      prevBtn.style.display = items.length > 1 ? 'grid' : 'none';
      nextBtn.style.display = items.length > 1 ? 'grid' : 'none';
      lb.classList.add('is-open');
    }

    function close() {
      lb.classList.remove('is-open');
    }

    items.forEach((item, i) => {
      item.el.addEventListener('click', (e) => {
        e.preventDefault();
        show(i);
      });
    });

    lb.querySelector('.lb-close').addEventListener('click', close);
    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); show(idx - 1); });
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); show(idx + 1); });
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });

    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  function boot() {
    if (initialized) {
      revealVisibleNow(Array.from(document.querySelectorAll('[data-reveal]')));
      return;
    }
    initialized = true;
    initScrollProgress();
    initReveals();
    initSpecularButtons();
    initLightbox();
  }

  window.addEventListener('preview-unlocked', () => {
    setTimeout(boot, 60);
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.body.classList.contains('gate-locked')) {
      boot();
    }
  });
})();
