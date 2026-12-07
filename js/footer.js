/* ==========================================================================
   Footer — Curtain Reveal Parallax, Live Dhaka Clock, Variable-Weight Wordmark & Back-to-Top
   ========================================================================== */
(function () {
  window.AuremFooter = function initFooter() {
    const wrap = document.getElementById('contact');
    const inner = wrap ? wrap.querySelector('.ah-footer__inner') : null;
    const clockEl = document.getElementById('ah-dhaka-clock');
    const statusDot = document.getElementById('ah-studio-dot');
    const statusText = document.getElementById('ah-studio-status');
    const wordmark = document.getElementById('ah-wordmark');
    const chars = wordmark ? Array.from(wordmark.querySelectorAll('.ah-wm-char')) : [];
    const toTop = document.getElementById('ah-totop');

    // Curtain Reveal Parallax on Desktop when footer fits viewport
    function setupReveal() {
      if (!wrap || !inner || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
      if (window.innerWidth >= 1024 && wrap.offsetHeight <= window.innerHeight + 60) {
        wrap.classList.add('is-reveal');
        gsap.fromTo(
          inner,
          { y: -120 },
          {
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: true
            }
          }
        );
        gsap.fromTo(
          wrap,
          { '--veil': 0.85 },
          {
            '--veil': 0,
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: true
            }
          }
        );
      }
    }
    setupReveal();

    // Live Ticking Asia/Dhaka Clock + Studio Open/Closed Status (09:00-19:00, Sun-Thu)
    function updateClock() {
      if (!clockEl) return;
      try {
        const now = new Date();
        const parts = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Dhaka',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          weekday: 'short',
          hour12: false
        }).formatToParts(now);

        const map = {};
        parts.forEach((p) => { map[p.type] = p.value; });
        clockEl.innerHTML = `${map.hour}:${map.minute}<span class="ah-clock__sec">:${map.second}</span>`;

        const hour = parseInt(map.hour, 10);
        const day = map.weekday; // Sun, Mon, Tue, Wed, Thu, Fri, Sat
        const isWorkday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'].includes(day);
        const isOpen = isWorkday && hour >= 9 && hour < 19;

        if (statusDot) statusDot.classList.toggle('is-open', isOpen);
        if (statusText) {
          statusText.textContent = isOpen
            ? 'Studio open · Dhaka (GMT+6)'
            : 'Studio closed · we reply by 10:00';
        }
      } catch (e) {
        clockEl.textContent = '10:00:00';
      }
    }
    updateClock();
    setInterval(updateClock, 1000);

    // Interactive Variable-Weight Wordmark Wave
    if (wrap && chars.length) {
      function setWeights(pointerX) {
        const wr = wrap.getBoundingClientRect();
        const reach = wr.width * 0.32;
        chars.forEach((ch) => {
          const r = ch.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const dist = Math.abs(pointerX - cx);
          const t = Math.max(0, 1 - dist / reach);
          const smooth = t * t * (3 - 2 * t);
          const w = Math.round(350 + smooth * 450); // 350 -> 800
          ch.style.setProperty('--w', w);
        });
      }

      wrap.addEventListener('pointermove', (e) => setWeights(e.clientX), { passive: true });
      wrap.addEventListener('pointerleave', () => {
        chars.forEach((ch) => ch.style.setProperty('--w', 650));
      });
    }

    // Back-to-top SVG Scroll Progress Ring
    if (toTop) {
      window.addEventListener('scroll', () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const p = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
        toTop.style.setProperty('--p', (1 - p).toFixed(4));
      }, { passive: true });

      toTop.addEventListener('click', () => {
        if (window.AuremCore) {
          window.AuremCore.scrollTo(0, { duration: 2.2 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  };
})();
