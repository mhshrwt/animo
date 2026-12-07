/* ==========================================================================
   (05) Clients Wall — Center-Out 3D Flip, SVG Draw, Radial Pointer Glow & Random Glint
   ========================================================================== */
(function () {
  window.AuremClients = function initClients() {
    const wall = document.getElementById('ah-client-wall');
    if (!wall) return;

    const tiles = Array.from(wall.querySelectorAll('.ah-client'));
    const drawPaths = wall.querySelectorAll('.ah-draw');

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.from(tiles, {
        rotationX: -80,
        opacity: 0,
        transformPerspective: 900,
        transformOrigin: 'center top',
        duration: 0.85,
        stagger: { amount: 0.55, from: 'center' },
        ease: 'power3.out',
        scrollTrigger: {
          trigger: wall,
          start: 'top 82%',
          once: true
        }
      });

      if (drawPaths.length) {
        gsap.to(drawPaths, {
          strokeDashoffset: 0,
          duration: 1.25,
          stagger: 0.06,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: wall,
            start: 'top 80%',
            once: true
          }
        });
      }
    }

    // Pointer radial ember glow
    wall.addEventListener('pointermove', (e) => {
      const wr = wall.getBoundingClientRect();
      wall.style.setProperty('--mx', `${e.clientX - wr.left}px`);
      wall.style.setProperty('--my', `${e.clientY - wr.top}px`);
    }, { passive: true });

    wall.addEventListener('pointerleave', () => {
      wall.style.setProperty('--mx', '-500px');
      wall.style.setProperty('--my', '-500px');
    });

    tiles.forEach((tile) => {
      tile.addEventListener('pointermove', (e) => {
        const r = tile.getBoundingClientRect();
        tile.style.setProperty('--cx', `${e.clientX - r.left}px`);
        tile.style.setProperty('--cy', `${e.clientY - r.top}px`);
      }, { passive: true });
    });

    // Periodic light glint on random tile every 2.4s
    setInterval(() => {
      const pick = tiles[Math.floor(Math.random() * tiles.length)];
      if (!pick) return;
      pick.classList.remove('is-glint');
      void pick.offsetWidth;
      pick.classList.add('is-glint');
      setTimeout(() => pick.classList.remove('is-glint'), 1100);
    }, 2400);
  };
})();
