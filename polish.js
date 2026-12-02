(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  const isHome = /(^|\/)index\.html$/.test(location.pathname) || /\/$/.test(location.pathname);

  /* ---------- intro curtain (home only, once per session) ---------- */
  if (isHome && !location.hash && !reduced) {
    let seen = false;
    try { seen = sessionStorage.getItem('ys-intro-seen') === '1'; } catch (e) {}
    if (!seen) {
      root.classList.add('intro-active', 'intro-lock');
      const intro = document.createElement('div');
      intro.className = 'intro';
      intro.setAttribute('aria-hidden', 'true');
      intro.innerHTML =
        '<div class="intro-inner">' +
          '<div class="intro-eyebrow">Personal Portfolio</div>' +
          '<div class="intro-brand">Yusuf <em>Salim</em></div>' +
          '<div class="intro-bar"><i></i></div>' +
          '<div class="intro-count">0%</div>' +
        '</div>';
      document.body.appendChild(intro);

      const fill = intro.querySelector('.intro-bar i');
      const count = intro.querySelector('.intro-count');
      requestAnimationFrame(() => intro.classList.add('intro-play'));

      const started = performance.now();
      const DURATION = 860;
      const tick = (now) => {
        const p = Math.min(1, (now - started) / DURATION);
        const eased = 1 - Math.pow(1 - p, 3);
        fill.style.width = (eased * 100).toFixed(1) + '%';
        count.textContent = Math.round(eased * 100) + '%';
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);

      setTimeout(() => {
        intro.classList.add('done');
        root.classList.remove('intro-lock', 'intro-active');
        document.dispatchEvent(new CustomEvent('intro:done'));
        try { sessionStorage.setItem('ys-intro-seen', '1'); } catch (e) {}
        setTimeout(() => intro.remove(), 1000);
      }, 1020);
    }
  }

  /* ---------- scroll progress line ---------- */
  const line = document.createElement('div');
  line.className = 'scroll-line';
  document.body.appendChild(line);

  /* ---------- back to top ---------- */
  const toTop = document.createElement('button');
  toTop.type = 'button';
  toTop.className = 'to-top';
  toTop.setAttribute('aria-label', 'Kembali ke atas');
  toTop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(toTop);
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- smart header ---------- */
  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  if (navToggle && header) {
    navToggle.addEventListener('click', () => header.classList.remove('nav-hidden'));
  }

  /* ---------- card entrance (replaces on-load .reveal) ---------- */
  const cardSelector = '.service-card, .photo-card, .work-item, .skill-card, .info-card, .value-card, .soft-card, .contact-card, .timeline li';
  const cards = Array.from(document.querySelectorAll(cardSelector)).filter(el => !el.closest('.hero'));

  if (!reduced) {
    const perParent = new Map();
    cards.forEach(el => {
      el.classList.remove('reveal', 'd1', 'd2', 'd3');
      el.classList.add('p-rise');
      const parent = el.parentElement;
      const index = perParent.get(parent) || 0;
      if (index < 6) el.style.setProperty('--pi', String(index));
      perParent.set(parent, index + 1);
    });

    const cardIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('p-in');
        if (entry.target.classList.contains('skill-card')) entry.target.classList.add('bar-on');
        cardIO.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
    cards.forEach(el => cardIO.observe(el));

    document.addEventListener('animationend', (e) => {
      const el = e.target;
      if (e.animationName === 'p-rise-in' && el.classList) {
        el.classList.remove('p-rise', 'p-in');
        el.style.removeProperty('--pi');
      }
    });
  } else {
    cards.forEach(el => el.classList.remove('reveal', 'd1', 'd2', 'd3'));
  }

  /* ---------- count-up stats & skill percentages ---------- */
  if (!reduced) {
    const countUp = (el) => {
      const match = el.textContent.trim().match(/^(\d+)(\D*)$/);
      if (!match) return;
      const target = parseInt(match[1], 10);
      const suffix = match[2] || '';
      if (!target) return;
      const start = performance.now();
      const duration = 1100;
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        countIO.unobserve(entry.target);
        countUp(entry.target);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('.stat strong, .skill-card .pct').forEach(el => countIO.observe(el));
  }

  /* ---------- pointer polish (fine pointers only) ---------- */
  if (fine && !reduced) {
    const spotTargets = document.querySelectorAll('.service-card, .photo-card, .work-item, .skill-card, .info-card, .value-card, .soft-card, .contact-card');
    spotTargets.forEach(card => {
      card.classList.add('spot');
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
      }, { passive: true });
    });

    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width;
        const y = (e.clientY - r.top - r.height / 2) / r.height;
        btn.style.transform = 'translate(' + (x * 6).toFixed(1) + 'px, ' + (y * 4 - 2).toFixed(1) + 'px)';
      }, { passive: true });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });

    const hero = document.querySelector('.hero');
    const visual = document.querySelector('.hero-visual');
    if (hero && visual) {
      let mx = 0, my = 0, cx = 0, cy = 0, raf = 0;
      const loop = () => {
        cx += (mx - cx) * 0.09;
        cy += (my - cy) * 0.09;
        visual.style.transform = 'perspective(1100px) rotateX(' + (-cy * 3.2).toFixed(2) + 'deg) rotateY(' + (cx * 3.2).toFixed(2) + 'deg)';
        if (Math.abs(mx - cx) > 0.001 || Math.abs(my - cy) > 0.001) {
          raf = requestAnimationFrame(loop);
        } else {
          raf = 0;
        }
      };
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        my = ((e.clientY - r.top) / r.height - 0.5) * 2;
        if (!raf) raf = requestAnimationFrame(loop);
      }, { passive: true });
      hero.addEventListener('pointerleave', () => {
        mx = 0; my = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      });
    }
  }

  /* ---------- scroll state ---------- */
  let lastY = window.scrollY;
  let queued = false;
  const sync = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    line.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';

    if (header) {
      header.classList.toggle('scrolled', y > 24);
      const menuOpen = !!document.querySelector('.mobile-menu.open');
      if (y > 420 && y > lastY + 6 && !menuOpen) header.classList.add('nav-hidden');
      else if (y < lastY - 6 || y < 120 || menuOpen) header.classList.remove('nav-hidden');
    }

    toTop.classList.toggle('show', y > 700);
    lastY = y;
    queued = false;
  };
  window.addEventListener('scroll', () => {
    if (!queued) {
      requestAnimationFrame(sync);
      queued = true;
    }
  }, { passive: true });
  sync();
})();
