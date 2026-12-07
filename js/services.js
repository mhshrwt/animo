/* ==========================================================================
   (02) Services Accordion + Hover WebGL & (03) Process Pinned Horizontal Scroll
   ========================================================================== */
(function () {
  window.AuremServices = function initServices(svcGL) {
    const items = Array.from(document.querySelectorAll('.ah-svc__item'));

    items.forEach((item, idx) => {
      const head = item.querySelector('.ah-svc__head');
      if (!head) return;

      head.addEventListener('click', () => {
        const wasOpen = item.classList.contains('is-open');
        items.forEach((it) => {
          it.classList.remove('is-open');
          const btn = it.querySelector('.ah-svc__head');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          item.classList.add('is-open');
          head.setAttribute('aria-expanded', 'true');
        }
        if (typeof ScrollTrigger !== 'undefined') {
          setTimeout(() => ScrollTrigger.refresh(), 420);
        }
      });

      if (svcGL) {
        head.addEventListener('pointerenter', () => svcGL.show(idx));
        head.addEventListener('pointerleave', () => svcGL.hide());
      }
    });

    const list = document.querySelector('.ah-svc__list');
    if (list && svcGL) {
      list.addEventListener('pointerleave', () => svcGL.hide());
    }

    // (03) Process Pinned Horizontal Scroll
    const processSec = document.getElementById('process');
    const viewport = processSec ? processSec.querySelector('.ah-process__viewport') : null;
    const track = processSec ? processSec.querySelector('.ah-process__track') : null;
    const bar = processSec ? processSec.querySelector('.ah-process__bar') : null;
    const stepCurrent = document.getElementById('ah-process-current');
    const cards = processSec ? Array.from(processSec.querySelectorAll('.ah-proc-card')) : [];

    if (!processSec || !viewport || !track || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // SVG stroke-draw icons on enter (works on both desktop & mobile)
    cards.forEach((card, i) => {
      const paths = card.querySelectorAll('.ah-proc-card__icon svg *');
      if (!paths.length) return;
      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 1.0,
        delay: i * 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: processSec,
          start: 'top 78%',
          once: true
        }
      });
    });

    const mm = gsap.matchMedia();
    mm.add('(min-width: 721px)', () => {
      const getDist = () => Math.max(0, track.scrollWidth - viewport.clientWidth + 40);

      const tween = gsap.to(track, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: processSec,
          start: 'top top+=48',
          end: () => `+=${Math.max(800, getDist() * 1.15)}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate(self) {
            const p = self.progress;
            if (bar) {
              gsap.set(bar, { scaleX: 0.2 + p * 0.8 });
            }
            if (stepCurrent) {
              const step = Math.min(cards.length, Math.max(1, Math.round(p * (cards.length - 1)) + 1));
              stepCurrent.textContent = String(step).padStart(2, '0');
            }
          }
        }
      });

      return () => {
        tween.kill();
      };
    });
  };
})();