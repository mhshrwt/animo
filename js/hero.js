/* ==========================================================================
   Aurem Hero — Intro Reveal, Swoosh Underline, 3D Portrait Tilt, Story Autoplay & Scroll Scrub
   ========================================================================== */
(function () {
  window.AuremHero = function initHero() {
    const hero = document.getElementById('hero');
    if (!hero) return;

    const frame = hero.querySelector('.ah-portrait__frame');
    const portraitImg = frame ? frame.querySelector('img') : null;
    const outer = hero.querySelector('.ah-portrait__outer');
    const glow = hero.querySelector('.ah-portrait__glow');
    const stamp = hero.querySelector('.ah-portrait__stamp');
    const swooshes = hero.querySelectorAll('.ah-swoosh path');
    const lines = hero.querySelectorAll('.ah-hero__line');
    const content = hero.querySelector('.ah-hero__content');
    const side = hero.querySelector('.ah-side');
    const bigType = hero.querySelector('.ah-bigtype__track');

    // Hero Entrance Timeline
    if (typeof gsap !== 'undefined') {
      const tl = gsap.timeline();
      tl.from(lines, {
        y: 36,
        opacity: 0,
        duration: 0.95,
        stagger: 0.1,
        ease: 'expo.out'
      }, 0)
        .to(frame, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.25,
          ease: 'expo.inOut'
        }, 0.05)
        .to(portraitImg, {
          scale: 1,
          duration: 1.4,
          ease: 'expo.out'
        }, 0.05)
        .to(swooshes, {
          strokeDashoffset: 0,
          duration: 0.9,
          stagger: 0.18,
          ease: 'power3.out'
        }, 0.45);

      // Scroll-Out Scrub
      if (typeof ScrollTrigger !== 'undefined') {
        gsap.to(content, {
          yPercent: -18,
          opacity: 0.15,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
        });
        gsap.to(outer, {
          yPercent: 12,
          scale: 0.94,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
        });
        gsap.to(side, {
          yPercent: -28,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
        });
        if (bigType) {
          gsap.to(bigType, {
            xPercent: -8,
            ease: 'none',
            scrollTrigger: { trigger: hero, start: 'top bottom', end: 'bottom top', scrub: true }
          });
        }
      }

      // Pointer 3D Tilt & Layered Parallax on Portrait
      if (window.matchMedia('(pointer: fine)').matches && outer) {
        hero.addEventListener('pointermove', (e) => {
          const nx = (e.clientX / window.innerWidth) - 0.5;
          const ny = (e.clientY / window.innerHeight) - 0.5;
          gsap.to(outer, {
            rotationY: nx * 8,
            rotationX: -ny * 5,
            x: nx * 12,
            y: ny * 8,
            duration: 0.8,
            ease: 'power3.out',
            overwrite: 'auto'
          });
          if (glow) {
            gsap.to(glow, { x: nx * 24, y: ny * 20, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
          }
          if (stamp) {
            gsap.to(stamp, { x: -nx * 14, y: -ny * 10, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
          }
        }, { passive: true });
      }
    }

    // Studio Highlights Card — 3-bar 4.5s Autoplay + Click Advance
    const storyCard = document.getElementById('ah-story');
    if (storyCard) {
      const bars = Array.from(storyCard.querySelectorAll('.ah-story__bar'));
      const slides = Array.from(storyCard.querySelectorAll('.ah-story__slide'));
      let idx = 0;
      let barTween = null;

      function goToSlide(next) {
        idx = (next + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));

        bars.forEach((b, i) => {
          b.classList.toggle('is-done', i < idx);
          const fill = b.querySelector('i');
          if (!fill || typeof gsap === 'undefined') return;
          gsap.killTweensOf(fill);
          gsap.set(fill, { scaleX: i < idx ? 1 : 0 });
        });

        const activeFill = bars[idx] && bars[idx].querySelector('i');
        if (activeFill && typeof gsap !== 'undefined') {
          if (barTween) barTween.kill();
          barTween = gsap.fromTo(
            activeFill,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 4.5,
              ease: 'none',
              onComplete: () => goToSlide(idx + 1)
            }
          );
        }
      }

      storyCard.addEventListener('click', () => goToSlide(idx + 1));
      goToSlide(0);
    }
  };
})();
