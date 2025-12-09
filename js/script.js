document.addEventListener('DOMContentLoaded', () => {
  const qs = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => Array.from((ctx || document).querySelectorAll(sel));


  const yearEl = qs('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  qsa('img').forEach(img => {
    if (img.hasAttribute('loading')) return;
    const rect = img.getBoundingClientRect();
    const isAboveFold = rect.top < (window.innerHeight || 800);
    if (!isAboveFold) img.loading = 'lazy';
  });


  qsa('a[href^="#"]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href || href === '#' || href === '#!') return;
    a.addEventListener('click', (e) => {
      const id = href.slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      window.setTimeout(() => target.removeAttribute('tabindex'), 1000);

      hideMobileNav();
    });
  });


  const subscribeForm = qs('.subscribe-form');
  if (subscribeForm) {
    subscribeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = qs('input[type="email"]', subscribeForm);
      if (!input) return;
      const val = (input.value || '').trim();
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
      if (!emailRe.test(val)) {
        showToast('Введите корректный email');
        input.focus();
        return;
      }
      const btn = qs('button[type="submit"]', subscribeForm);
      input.disabled = true;
      if (btn) btn.disabled = true;
      showToast('Спасибо! Подписка оформлена');
      setTimeout(() => {
        input.value = '';
        input.disabled = false;
        if (btn) btn.disabled = false;
      }, 900);
    });
  }

  function showToast(text, opts = {}) {
    const t = document.createElement('div');
    t.className = 'gp-toast';
    t.setAttribute('role', 'status');
    t.setAttribute('aria-live', 'polite');
    t.textContent = text;
    Object.assign(t.style, {
      position: 'fixed',
      left: '50%',
      transform: 'translateX(-50%)',
      bottom: '24px',
      background: 'rgba(27,27,24,0.9)',
      color: '#fffaf3',
      padding: '10px 14px',
      borderRadius: '10px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
      zIndex: 1400,
      fontFamily: 'inherit',
      fontSize: '14px'
    });
    document.body.appendChild(t);
    const duration = typeof opts.duration === 'number' ? opts.duration : 3200;
    setTimeout(() => {
      t.style.transition = 'opacity 280ms ease, transform 280ms ease';
      t.style.opacity = '0';
      t.style.transform = 'translateX(-50%) translateY(8px)';
    }, duration);
    setTimeout(() => t.remove(), duration + 350);
  }


  const header = qs('.site-header') || qs('.hero') || qs('header');
  const mainNav = qs('.main-nav');
  let navList = qs('.main-nav .nav-list');
  let navToggleBtn = qs('.nav-toggle');

  function createNavToggle() {
    if (!header || !mainNav || !navList) return;
    if (!navToggleBtn) {
      navToggleBtn = document.createElement('button');
      navToggleBtn.className = 'nav-toggle';
      navToggleBtn.type = 'button';
      navToggleBtn.setAttribute('aria-expanded', 'false');
      navToggleBtn.setAttribute('aria-label', 'Открыть навигацию');
      navToggleBtn.innerHTML = '☰';
      header.insertBefore(navToggleBtn, mainNav);
      Object.assign(navToggleBtn.style, {
        fontSize: '18px',
        padding: '8px',
        borderRadius: '8px',
        border: 'none',
        background: 'transparent',
        color: 'inherit',
        cursor: 'pointer'
      });
    }

    navToggleBtn.addEventListener('click', () => {
      const expanded = navToggleBtn.getAttribute('aria-expanded') === 'true';
      navToggleBtn.setAttribute('aria-expanded', String(!expanded));
      if (!expanded) showMobileNav(); else hideMobileNav();
    });
  }

  function showMobileNav() {
    if (!navList || !header) return;
    document.body.classList.add('nav-open');
    navToggleBtn.setAttribute('aria-expanded', 'true');
    navList.style.display = 'flex';
    navList.style.flexDirection = 'column';
    navList.style.position = 'absolute';
    navList.style.top = `${header.offsetHeight}px`;
    navList.style.right = '12px';
    navList.style.background = 'rgba(255,250,242,0.97)';
    navList.style.padding = '10px';
    navList.style.borderRadius = '10px';
    navList.style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)';
    navList.style.zIndex = 110;
    const links = qsa('a', navList);
    if (links[0]) links[0].focus();
    document.addEventListener('click', outsideNavListener);
    document.addEventListener('keydown', escCloseListener);
  }

  function hideMobileNav() {
    if (!navList || !navToggleBtn) return;
    document.body.classList.remove('nav-open');
    navToggleBtn.setAttribute('aria-expanded', 'false');
    navList.style.display = '';
    navList.style.flexDirection = '';
    navList.style.position = '';
    navList.style.top = '';
    navList.style.right = '';
    navList.style.background = '';
    navList.style.padding = '';
    navList.style.borderRadius = '';
    navList.style.boxShadow = '';
    navList.style.zIndex = '';
    document.removeEventListener('click', outsideNavListener);
    document.removeEventListener('keydown', escCloseListener);
  }

  function outsideNavListener(e) {
    if (!header.contains(e.target)) hideMobileNav();
  }
  function escCloseListener(e) {
    if (e.key === 'Escape') hideMobileNav();
  }

  if (mainNav && navList) createNavToggle();
  window.addEventListener('resize', () => {
    if (window.innerWidth > 520 && navList) {
      navList.style.display = '';
      hideMobileNav();
    }
  });


  const revealTargets = qsa('.panel-title, .panel-text, .card, .artifact, .hero-left, .hero-right, .hero-inner');
  const ioOptions = { root: null, rootMargin: '0px 0px -12% 0px', threshold: 0.08 };
  let revealObserver;
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, ioOptions);
    revealTargets.forEach(el => revealObserver.observe(el));
    // Immediately mark those already visible (avoid flicker)
    revealTargets.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < (window.innerHeight || 800) * 0.9) el.classList.add('in-view');
    });
  } else {

    revealTargets.forEach(el => el.classList.add('in-view'));
  }

  (function createMagicDust() {
    const heroEl = qs('.hero');
    if (!heroEl) return;
    const isSmall = window.innerWidth <= 520;
    const count = isSmall ? 10 : (window.innerWidth <= 820 ? 18 : 30);

    const computed = getComputedStyle(heroEl);
    if (computed.position === 'static') heroEl.style.position = 'relative';
    for (let i = 0; i < count; i++) {
      const d = document.createElement('div');
      d.className = 'magic-dust';
      d.style.left = (Math.random() * 100) + '%';
      d.style.top = (Math.random() * 100) + '%';
      d.style.opacity = (0.25).toFixed(2);
      d.style.animationDelay = (6).toFixed(2) + 's';

      const size = 3 + 1;
      d.style.width = `${size}px`;
      d.style.height = `${size}px`;
      heroEl.appendChild(d);
    }
  })();


  qsa('.card, .artifact').forEach(el => {
    el.addEventListener('mouseenter', () => el.classList.add('magic-glow'));
    el.addEventListener('mouseleave', () => el.classList.remove('magic-glow'));

    el.addEventListener('focusin', () => el.classList.add('magic-glow'));
    el.addEventListener('focusout', () => el.classList.remove('magic-glow'));
  });


  function openImageModal(src, alt) {
    const overlay = document.createElement('div');
    overlay.className = 'gp-img-modal';
    Object.assign(overlay.style, {
      position: 'fixed',
      inset: '0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(0,0,0,0.7)',
      zIndex: 1600,
      padding: '20px'
    });
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt || '';
    img.style.maxWidth = 'min(92vw, 1000px)';
    img.style.maxHeight = '92vh';
    img.style.borderRadius = '10px';
    img.style.boxShadow = '0 20px 60px rgba(0,0,0,0.6)';
    img.loading = 'eager';
    overlay.appendChild(img);
    overlay.addEventListener('click', () => overlay.remove());
    document.body.appendChild(overlay);

    function onKey(e) { if (e.key === 'Escape') overlay.remove(); }
    document.addEventListener('keydown', onKey, { once: true });
  }

  qsa('.card img, .artifact img').forEach(img => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => openImageModal(img.src, img.alt));
  });


  qsa('.card, .artifact').forEach(el => {
    el.setAttribute('tabindex', '0');
  });
});
