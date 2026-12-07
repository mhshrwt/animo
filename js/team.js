/* ==========================================================================
   (06) Team — Pinned Messy Deck -> Circular Fan -> Alternating Row + 3D Flip
   ========================================================================== */
(function () {
  window.AuremTeam = function initTeam() {
    const teamSec = document.getElementById('team');
    const deck = document.getElementById('ah-team-deck');
    if (!teamSec || !deck) return;

    const cards = Array.from(deck.querySelectorAll('.ah-member'));

    // Click to 3D flip
    cards.forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        card.classList.toggle('is-flipped');
      });
    });

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      // Seeded deterministic pile offsets
      const pileOffsets = [
        { x: -18, y: -10, r: -11 },
        { x: 14, y: 8, r: 7 },
        { x: -10, y: 14, r: -5 },
        { x: 20, y: -12, r: 10 },
        { x: -14, y: 6, r: -8 },
        { x: 8, y: -6, r: 4 },
        { x: 0, y: 10, r: -3 }
      ];

      function computeTargets() {
        // Reset transforms to measure natural grid positions
        gsap.set(cards, { clearProps: 'transform' });
        const deckRect = deck.getBoundingClientRect();
        const centerX = deckRect.left + deckRect.width / 2;
        const centerY = deckRect.top + deckRect.height / 2;
        const cardH = cards[0] ? cards[0].offsetHeight : 360;
        const R = cardH * 2.4;
        const mid = (cards.length - 1) / 2;

        return cards.map((card, i) => {
          const r = card.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;

          // Offset to center messy pile
          const p = pileOffsets[i % pileOffsets.length];
          const pileX = (centerX - cx) + p.x;
          const pileY = (centerY - cy) + p.y;
          const pileR = p.r;

          // Circular arc fan positions around deck center
          const angle = (i - mid) * 0.14;
          const fanCenterX = centerX + Math.sin(angle) * (R * 0.56);
          const fanCenterY = centerY + (1 - Math.cos(angle)) * R * 0.35 - 24;
          const fanX = fanCenterX - cx;
          const fanY = fanCenterY - cy;
          const fanR = (i - mid) * 6.5;

          // Final alternating row
          const rowY = i % 2 === 0 ? -14 : 14;

          return { pileX, pileY, pileR, fanX, fanY, fanR, rowY, idx: i };
        });
      }

      let targets = computeTargets();

      function applyProgress(progress) {
        cards.forEach((card, i) => {
          const t = targets[i];
          let x, y, rot;
          if (progress < 0.45) {
            const k = progress / 0.45;
            const e = 1 - Math.pow(1 - k, 2);
            x = t.pileX + (t.fanX - t.pileX) * e;
            y = t.pileY + (t.fanY - t.pileY) * e;
            rot = t.pileR + (t.fanR - t.pileR) * e;
          } else {
            const k = (progress - 0.45) / 0.55;
            const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
            x = t.fanX * (1 - e);
            y = t.fanY + (t.rowY - t.fanY) * e;
            rot = t.fanR * (1 - e);
          }
          card.style.zIndex = progress < 0.25 ? String(cards.length - i) : String(i + 1);
          gsap.set(card, { x, y, rotation: rot });
        });
      }

      applyProgress(0);

      let st = null;
      st = ScrollTrigger.create({
        trigger: teamSec,
        start: 'top top+=40',
        end: () => `+=${Math.round(window.innerHeight * 1.4)}`,
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onRefresh(self) {
          targets = computeTargets();
          applyProgress(self ? self.progress : 0);
        },
        onUpdate(self) {
          applyProgress(self.progress);
        }
      });

      return () => {
        st.kill();
        gsap.set(cards, { clearProps: 'all' });
      };
    });
  };
})();
