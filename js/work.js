/* ==========================================================================
   (04) Selected Work — Sticky Overlapping Stack, Cursor Color Spotlight & Infinite Draggable Reel
   ========================================================================== */
(function () {
  window.AuremWork = function initWork() {
    const stack = document.getElementById('ah-stack');
    const cards = stack ? Array.from(stack.querySelectorAll('.ah-proj')) : [];

    // Sticky Overlapping Card Stack + Unclip + Parallax + Underlying Shrink/Tilt/Dim
    if (cards.length && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      cards.forEach((card, i) => {
        const media = card.querySelector('.ah-proj__media');

        gsap.to(card, {
          clipPath: 'inset(0% 0% 0% 0% round 28px)',
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            start: 'top 92%',
            end: 'top 25%',
            scrub: true
          }
        });

        if (media) {
          gsap.fromTo(media, { yPercent: -6 }, {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          });
        }

        // Underlying card shrinks, tilts back, and dims as next card slides over
        const nextCard = cards[i + 1];
        if (nextCard) {
          gsap.to(card, {
            scale: 0.88,
            rotationX: 7,
            transformPerspective: 1400,
            '--dim': 0.62,
            ease: 'none',
            scrollTrigger: {
              trigger: nextCard,
              start: 'top bottom',
              end: 'top 16%',
              scrub: true
            }
          });
        }
      });
    }

    // Cursor Full-Color Spotlight Reveal
    cards.forEach((card) => {
      let cx = 50, cy = 50, tx = 50, ty = 50, cr = 0, tr = 0;
      let rafActive = false;

      function tick() {
        cx += (tx - cx) * 0.16;
        cy += (ty - cy) * 0.16;
        cr += (tr - cr) * 0.16;
        card.style.setProperty('--x', `${cx}%`);
        card.style.setProperty('--y', `${cy}%`);
        card.style.setProperty('--r', `${cr}px`);
        if (Math.abs(tr - cr) > 0.4 || tr > 0) {
          requestAnimationFrame(tick);
        } else {
          rafActive = false;
        }
      }

      function ensureTick() {
        if (!rafActive) {
          rafActive = true;
          requestAnimationFrame(tick);
        }
      }

      card.addEventListener('pointerenter', (e) => {
        const r = card.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width) * 100;
        ty = ((e.clientY - r.top) / r.height) * 100;
        cx = tx;
        cy = ty;
        tr = 210;
        ensureTick();
      });

      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width) * 100;
        ty = ((e.clientY - r.top) / r.height) * 100;
        tr = 210;
        ensureTick();
      });

      card.addEventListener('pointerleave', () => {
        tr = 0;
        ensureTick();
      });

      // Touch tap toggles full-color spotlight on mobile
      card.addEventListener('click', (e) => {
        if (window.matchMedia('(pointer: coarse)').matches) {
          const r = card.getBoundingClientRect();
          tx = ((e.clientX - r.left) / r.width) * 100 || 50;
          ty = ((e.clientY - r.top) / r.height) * 100 || 45;
          tr = tr > 0 ? 0 : 220;
          ensureTick();
        }
      });
    });

    // Infinite Auto-Drifting & Pointer-Draggable Project Reel
    const reel = document.getElementById('ah-reel');
    const track = document.getElementById('ah-reel-track');
    if (reel && track) {
      // Clone cards once for seamless loop
      track.innerHTML += track.innerHTML;
      const reelCards = Array.from(track.querySelectorAll('.ah-reel-card'));

      let x = 0;
      let halfWidth = track.scrollWidth / 2;
      let dragging = false;
      let startX = 0;
      let dragVel = 0;
      let lastPointerX = 0;
      let scrollBoost = 0;
      let skew = 0;

      window.addEventListener('resize', () => {
        halfWidth = track.scrollWidth / 2;
      });

      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.create({
          trigger: reel,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate(self) {
            scrollBoost = Math.max(-3.5, Math.min(3.5, -self.getVelocity() / 650));
          }
        });
      }

      reel.addEventListener('pointerdown', (e) => {
        dragging = true;
        startX = e.clientX;
        lastPointerX = e.clientX;
        dragVel = 0;
        reel.setPointerCapture(e.pointerId);
      });

      reel.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastPointerX;
        lastPointerX = e.clientX;
        x += dx;
        dragVel = dx;
      });

      function endDrag() {
        dragging = false;
      }
      reel.addEventListener('pointerup', endDrag);
      reel.addEventListener('pointercancel', endDrag);

      function loopReel() {
        requestAnimationFrame(loopReel);
        if (!dragging) {
          x += -0.45 + scrollBoost + dragVel * 0.92;
          dragVel *= 0.94;
          scrollBoost *= 0.92;
        }

        if (halfWidth > 0) {
          if (x <= -halfWidth) x += halfWidth;
          if (x > 0) x -= halfWidth;
        }

        const targetSkew = Math.max(-9, Math.min(9, (dragging ? dragVel : scrollBoost * 2 + dragVel) * 0.45));
        skew += (targetSkew - skew) * 0.14;

        track.style.transform = `translate3d(${x}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      }
      loopReel();
    }
  };
})();