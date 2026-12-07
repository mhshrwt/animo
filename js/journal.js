/* ==========================================================================
   (07) Journal — 7-Slice Venetian Blind Stage, Filters & 6s Autoplay List
   ========================================================================== */
(function () {
  window.AuremJournal = function initJournal() {
    const journalSec = document.getElementById('journal');
    if (!journalSec) return;

    const slicesWrap = document.getElementById('ah-slices');
    const stageCat = document.getElementById('ah-stage-cat');
    const stageMeta = document.getElementById('ah-stage-meta');
    const stageTitle = document.getElementById('ah-stage-title');
    const stageExcerpt = document.getElementById('ah-stage-excerpt');
    const stageAvatar = document.getElementById('ah-stage-avatar');
    const stageAuthor = document.getElementById('ah-stage-author');
    const filters = Array.from(journalSec.querySelectorAll('.ah-filter'));
    const items = Array.from(journalSec.querySelectorAll('.ah-jitem'));
    const grid = journalSec.querySelector('.ah-journal__grid');

    // Build 7 slice layers once
    const SLICE_COUNT = 7;
    if (slicesWrap) {
      slicesWrap.innerHTML = '';
      for (let i = 0; i < SLICE_COUNT; i++) {
        const s = document.createElement('div');
        s.className = 'ah-slice';
        s.style.setProperty('--i', i);
        s.innerHTML = '<div class="ah-slice__img"></div>';
        slicesWrap.appendChild(s);
      }
    }

    const sliceImgs = slicesWrap ? Array.from(slicesWrap.querySelectorAll('.ah-slice__img')) : [];
    let activeIdx = 0;
    let barTween = null;
    let isPaused = false;
    let firstRender = true;

    function getVisibleItems() {
      return items.filter((it) => !it.classList.contains('is-hidden'));
    }

    function setStage(item) {
      if (!item) return;
      const imgUrl = item.getAttribute('data-img');
      const cat = item.getAttribute('data-cat');
      const date = item.getAttribute('data-date');
      const read = item.getAttribute('data-read');
      const title = item.getAttribute('data-title');
      const excerpt = item.getAttribute('data-excerpt');
      const author = item.getAttribute('data-author');
      const avatar = item.getAttribute('data-avatar');

      if (stageCat) stageCat.textContent = cat;
      if (stageMeta) stageMeta.textContent = `${date} · ${read}`;
      if (stageTitle) stageTitle.textContent = title;
      if (stageExcerpt) stageExcerpt.textContent = excerpt;
      if (stageAuthor) stageAuthor.textContent = author;
      if (stageAvatar && avatar) stageAvatar.src = avatar;

      // 7-slice Venetian blind transition
      if (sliceImgs.length) {
        sliceImgs.forEach((el) => {
          el.style.backgroundImage = `url("${imgUrl}")`;
        });

        if (!firstRender && typeof gsap !== 'undefined') {
          gsap.fromTo(
            sliceImgs,
            { yPercent: (i) => (i % 2 === 0 ? -101 : 101) },
            { yPercent: 0, duration: 1.0, stagger: 0.05, ease: 'expo.inOut', overwrite: true }
          );
          gsap.fromTo(
            [stageTitle, stageExcerpt, stageMeta],
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' }
          );
        }
      }
      firstRender = false;
    }

    function selectItem(item) {
      const visible = getVisibleItems();
      if (!visible.length) return;
      if (!item || item.classList.contains('is-hidden')) item = visible[0];

      activeIdx = items.indexOf(item);
      items.forEach((it) => {
        const isCurrent = it === item;
        it.classList.toggle('is-active', isCurrent);
        const bar = it.querySelector('.ah-jitem__bar');
        if (bar && typeof gsap !== 'undefined') {
          gsap.killTweensOf(bar);
          gsap.set(bar, { scaleX: 0 });
        }
      });

      setStage(item);

      const activeBar = item.querySelector('.ah-jitem__bar');
      if (activeBar && typeof gsap !== 'undefined') {
        if (barTween) barTween.kill();
        barTween = gsap.fromTo(
          activeBar,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 6,
            ease: 'none',
            paused: isPaused,
            onComplete() {
              const vis = getVisibleItems();
              const curPos = vis.indexOf(item);
              const nextItem = vis[(curPos + 1) % vis.length];
              selectItem(nextItem);
            }
          }
        );
      }
    }

    items.forEach((item) => {
      item.addEventListener('click', () => selectItem(item));
    });

    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        filters.forEach((b) => b.classList.toggle('is-active', b === btn));

        items.forEach((it) => {
          const cat = it.getAttribute('data-cat').toLowerCase();
          const show = filter === 'all' || cat === filter;
          it.classList.toggle('is-hidden', !show);
        });

        const vis = getVisibleItems();
        if (vis.length) selectItem(vis[0]);
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      });
    });

    if (grid) {
      grid.addEventListener('pointerenter', () => {
        isPaused = true;
        if (barTween) barTween.pause();
      });
      grid.addEventListener('pointerleave', () => {
        isPaused = false;
        if (barTween) barTween.resume();
      });
      grid.addEventListener('focusin', () => {
        isPaused = true;
        if (barTween) barTween.pause();
      });
      grid.addEventListener('focusout', () => {
        isPaused = false;
        if (barTween) barTween.resume();
      });
    }

    if (items.length) selectItem(items[0]);
  };
})();
