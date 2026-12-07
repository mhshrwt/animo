/* ==========================================================================
   Aurem Core — Lenis + GSAP ScrollTrigger, Preloader, Cursor, Magnetic, Counters & Modals
   ========================================================================== */
(function () {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true
    });

    if (typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
    }

    if (typeof gsap !== 'undefined') {
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  window.AuremCore = {
    getLenis: () => lenis,
    scrollTo: (target, opts) => {
      if (lenis) {
        lenis.scrollTo(target, opts || { duration: 1.4 });
      } else if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'smooth' });
      } else {
        const el = typeof target === 'string' ? document.querySelector(target) : target;
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // Smooth anchor links
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href && href.length > 1) {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        window.AuremCore.scrollTo(target, { duration: 1.5, offset: -40 });
      }
    }
  });

  // Custom Cursor & [data-cursor-label]
  function initCursor() {
    if (!window.matchMedia('(pointer: fine)').matches || typeof gsap === 'undefined') return;
    const dot = document.getElementById('ah-cursor');
    const ring = document.getElementById('ah-cursor-ring');
    const ringLabel = document.getElementById('ah-cursor-label');
    if (!dot || !ring) return;

    const dotX = gsap.quickTo(dot, 'left', { duration: 0.12, ease: 'power3.out' });
    const dotY = gsap.quickTo(dot, 'top', { duration: 0.12, ease: 'power3.out' });
    const ringX = gsap.quickTo(ring, 'left', { duration: 0.5, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'top', { duration: 0.5, ease: 'power3.out' });

    window.addEventListener('pointermove', (e) => {
      dot.classList.add('is-visible');
      ring.classList.add('is-visible');
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);

      const labelTarget = e.target.closest('[data-cursor-label]');
      if (labelTarget) {
        ring.classList.add('is-label');
        ring.classList.remove('is-hover');
        dot.classList.add('is-hidden-dot');
        if (ringLabel) ringLabel.textContent = labelTarget.getAttribute('data-cursor-label');
      } else {
        ring.classList.remove('is-label');
        dot.classList.remove('is-hidden-dot');
        if (ringLabel) ringLabel.textContent = '';

        const hoverTarget = e.target.closest('a, button, .ah-member, .ah-jitem, .ah-client, .ah-svc__head');
        ring.classList.toggle('is-hover', Boolean(hoverTarget));
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      dot.classList.remove('is-visible');
      ring.classList.remove('is-visible');
    });
  }

  // [data-magnetic] controls
  function initMagnetic() {
    if (!window.matchMedia('(pointer: fine)').matches || typeof gsap === 'undefined') return;
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - (rect.left + rect.width / 2)) * 0.3;
        const y = (e.clientY - (rect.top + rect.height / 2)) * 0.35;
        gsap.to(el, { x, y, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
      });
      el.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
      });
    });
  }

  // Animated numeric counters [data-count]
  function initCounters() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = parseFloat(el.getAttribute('data-count'));
      const start = parseFloat(el.getAttribute('data-count-start') || '0');
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const state = { val: start };

      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter() {
          gsap.to(state, {
            val: target,
            duration: 1.6,
            ease: 'power2.out',
            onUpdate() {
              el.textContent = decimals > 0 ? state.val.toFixed(decimals) : Math.round(state.val);
            }
          });
        }
      });
    });
  }

  // Hairline section rules draw
  function initRules() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    document.querySelectorAll('.ah-rule').forEach((rule) => {
      gsap.from(rule, {
        scaleX: 0,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: rule,
          start: 'top 90%',
          once: true
        }
      });
    });
  }

  // Modals (Showreel & Start Project)
  function initModals() {
    const openers = document.querySelectorAll('[data-modal-open]');
    const modals = document.querySelectorAll('.ah-modal');

    function closeAll() {
      modals.forEach((m) => m.classList.remove('is-open'));
      document.body.classList.remove('modal-open');
    }

    openers.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const id = btn.getAttribute('data-modal-open');
        const modal = document.getElementById(id);
        if (!modal) return;
        closeAll();
        modal.classList.add('is-open');
        document.body.classList.add('modal-open');
      });
    });

    modals.forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.ah-modal__close')) {
          closeAll();
        }
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAll();
    });

    const projectForm = document.getElementById('ah-project-form');
    const formMsg = document.getElementById('ah-form-msg');
    if (projectForm && formMsg) {
      projectForm.addEventListener('submit', (e) => {
        e.preventDefault();
        formMsg.textContent = 'Brief received — Rafi & Clara will reply within 24 hours.';
        projectForm.reset();
      });
    }
  }

  // Preloader sequence
  function runPreloader(onReveal) {
    const pre = document.getElementById('ah-preloader');
    const countEl = document.getElementById('ah-preloader-count');
    const barEl = document.getElementById('ah-preloader-bar');
    const innerEl = document.getElementById('ah-preloader-inner');

    if (!pre || typeof gsap === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (pre) pre.remove();
      document.body.classList.remove('is-loading');
      if (onReveal) onReveal();
      return;
    }

    const obj = { n: 0 };
    const tl = gsap.timeline({
      onComplete() {
        document.body.classList.remove('is-loading');
        pre.remove();
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      }
    });

    tl.to(obj, {
      n: 100,
      duration: 1.55,
      ease: 'power2.inOut',
      onUpdate() {
        if (countEl) countEl.textContent = String(Math.round(obj.n)).padStart(3, '0');
      }
    }, 0)
      .to(barEl, { scaleX: 1, duration: 1.55, ease: 'power2.inOut' }, 0)
      .to(innerEl, { yPercent: -30, opacity: 0, duration: 0.55, ease: 'power3.in' }, '+=0.08')
      .add(() => {
        if (onReveal) onReveal();
      }, '-=0.15')
      .to(pre, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 1.0,
        ease: 'expo.inOut'
      }, '-=0.1');
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initMagnetic();
    initCounters();
    initRules();
    initModals();

    const safe = (fn, arg) => {
      if (!fn) return null;
      try {
        return fn(arg);
      } catch (err) {
        console.error('[Aurem init error]', err);
        return null;
      }
    };

    const heroGL = safe(window.AuremHeroGL);
    safe(window.AuremNav);
    safe(window.AuremAboutGL);
    safe(window.AuremAbout);
    const svcGL = safe(window.AuremServicesGL);
    safe(window.AuremServices, svcGL);
    safe(window.AuremWork);
    safe(window.AuremClients);
    safe(window.AuremTeam);
    safe(window.AuremJournal);
    safe(window.AuremFooter);

    runPreloader(() => {
      if (heroGL && heroGL.reveal) heroGL.reveal();
      safe(window.AuremHero);
    });
  });
})();
