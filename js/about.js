/* ==========================================================================
   (01) About — Split-Word Scrub Reveal, Ticker, Value Line Draws & Crossed Diagonal Marquee
   ========================================================================== */
(function () {
  window.AuremAbout = function initAbout() {
    const about = document.getElementById('about');
    if (!about) return;

    // Word-by-word scrubbed reveal
    const words = about.querySelectorAll('.ah-sw');
    const inlinePills = about.querySelectorAll('.ah-inline-pill');
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      if (words.length) {
        gsap.to(words, {
          opacity: 1,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: '.ah-statement',
            start: 'top 82%',
            end: 'bottom 45%',
            scrub: true
          }
        });
      }

      if (inlinePills.length) {
        gsap.from(inlinePills, {
          scale: 0,
          rotation: -40,
          duration: 0.7,
          stagger: 0.14,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: '.ah-statement',
            start: 'top 65%',
            once: true
          }
        });
      }

      // Value row line draws & staggered text rise
      about.querySelectorAll('.ah-value').forEach((row) => {
        const line = row.querySelector('.ah-value__line');
        if (line) {
          gsap.from(line, {
            scaleX: 0,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: { trigger: row, start: 'top 88%', once: true }
          });
        }
        gsap.from(row.querySelector('.ah-value__body'), {
          y: 22,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: { trigger: row, start: 'top 88%', once: true }
        });
      });

      // Ticker parallax drift
      const ticker = about.querySelector('.ah-ticker');
      if (ticker) {
        gsap.fromTo(ticker, { y: 40 }, {
          y: -40,
          ease: 'none',
          scrollTrigger: { trigger: '.ah-about__arch', start: 'top bottom', end: 'bottom top', scrub: true }
        });
      }

      // Crossed Diagonal Marquee Ribbons
      const frontTrack = about.querySelector('.ah-ribbon--front .ah-ribbon__track');
      const backTrack = about.querySelector('.ah-ribbon--back .ah-ribbon__track');
      const ribbons = about.querySelectorAll('.ah-ribbon');

      if (frontTrack && backTrack) {
        gsap.fromTo(frontTrack, { xPercent: 0 }, {
          xPercent: -28,
          ease: 'none',
          scrollTrigger: { trigger: '.ah-band', start: 'top bottom', end: 'bottom top', scrub: true }
        });
        gsap.fromTo(backTrack, { xPercent: -28 }, {
          xPercent: 0,
          ease: 'none',
          scrollTrigger: { trigger: '.ah-band', start: 'top bottom', end: 'bottom top', scrub: true }
        });

        let skewReset = null;
        ScrollTrigger.create({
          trigger: '.ah-band',
          start: 'top bottom',
          end: 'bottom top',
          onUpdate(self) {
            const skew = Math.max(-10, Math.min(10, self.getVelocity() / 220));
            gsap.to(ribbons, { skewX: skew, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
            clearTimeout(skewReset);
            skewReset = setTimeout(() => {
              gsap.to(ribbons, { skewX: 0, duration: 0.55, ease: 'power3.out' });
            }, 90);
          }
        });
      }
    }

    // "Currently crafting" vertical ticker (2.6s interval)
    const tickerItems = Array.from(about.querySelectorAll('.ah-ticker__item'));
    if (tickerItems.length > 1) {
      let current = 0;
      setInterval(() => {
        tickerItems[current].classList.remove('is-active');
        current = (current + 1) % tickerItems.length;
        tickerItems[current].classList.add('is-active');
      }, 2600);
    }
  };
})();
