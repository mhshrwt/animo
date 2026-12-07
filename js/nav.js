/* ==========================================================================
   Aurem Navigation — Sliding Pill Indicator, Dropdowns, Scroll Hide & Fullscreen Tree Menu
   ========================================================================== */
(function () {
  window.AuremNav = function initNav() {
    const header = document.getElementById('ah-nav');
    const pillWrap = document.getElementById('ah-nav-links');
    const indicator = document.getElementById('ah-nav-indicator');
    const navLinks = pillWrap ? Array.from(pillWrap.querySelectorAll('.ah-nav__link')) : [];
    const navItems = pillWrap ? Array.from(pillWrap.querySelectorAll('.ah-nav__item')) : [];
    const menuBtn = document.getElementById('ah-menu-btn');
    const menuDrawer = document.getElementById('ah-menu');
    const menuLinks = menuDrawer ? Array.from(menuDrawer.querySelectorAll('.ah-menu__link')) : [];
    const subHead = document.getElementById('ah-menu-subhead');
    const subList = document.getElementById('ah-menu-sublist');

    // Sliding Pill Indicator
    function moveIndicator(targetEl, immediate) {
      if (!indicator || !targetEl || !pillWrap) return;
      const wrapRect = pillWrap.getBoundingClientRect();
      const elRect = targetEl.getBoundingClientRect();
      const left = elRect.left - wrapRect.left;
      const width = elRect.width;

      if (immediate || typeof gsap === 'undefined') {
        indicator.style.transform = `translateX(${left - 5}px)`;
        indicator.style.width = `${width}px`;
      } else {
        gsap.to(indicator, {
          x: left - 5,
          width,
          duration: 0.55,
          ease: 'power3.out',
          overwrite: 'auto'
        });
      }
    }

    const activeLink = pillWrap ? pillWrap.querySelector('.ah-nav__link.is-active') : null;
    if (activeLink) {
      requestAnimationFrame(() => moveIndicator(activeLink, true));
      window.addEventListener('resize', () => moveIndicator(activeLink, true));
    }

    navLinks.forEach((link) => {
      link.addEventListener('pointerenter', () => moveIndicator(link));
      link.addEventListener('focus', () => moveIndicator(link));
    });

    if (pillWrap && activeLink) {
      pillWrap.addEventListener('pointerleave', () => moveIndicator(activeLink));
    }

    // Dropdown Hover (220ms close delay) & Keyboard
    navItems.forEach((item) => {
      const dd = item.querySelector('.ah-dropdown');
      if (!dd) return;
      let closeTimer = null;

      function openDD() {
        clearTimeout(closeTimer);
        navItems.forEach((other) => {
          if (other !== item) other.classList.remove('is-open');
        });
        item.classList.add('is-open');
      }

      function closeDD() {
        closeTimer = setTimeout(() => item.classList.remove('is-open'), 220);
      }

      item.addEventListener('pointerenter', openDD);
      item.addEventListener('pointerleave', closeDD);
      item.addEventListener('focusin', openDD);
      item.addEventListener('focusout', (e) => {
        if (!item.contains(e.relatedTarget)) closeDD();
      });
    });

    // Scroll hide/show header
    let lastScrollY = window.scrollY;
    let headerHidden = false;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (header) {
        header.classList.toggle('is-scrolled', y > 60);
        if (!menuDrawer || !menuDrawer.classList.contains('is-open')) {
          if (y > 400 && y > lastScrollY + 6 && !headerHidden) {
            headerHidden = true;
            if (typeof gsap !== 'undefined') {
              gsap.to(header, { yPercent: -110, duration: 0.6, ease: 'power3.out' });
            }
          } else if ((y < lastScrollY - 6 || y <= 380) && headerHidden) {
            headerHidden = false;
            if (typeof gsap !== 'undefined') {
              gsap.to(header, { yPercent: 0, duration: 0.6, ease: 'power3.out' });
            }
          }
        }
      }
      lastScrollY = y;
    }, { passive: true });

    // Fullscreen Tree Menu Data & Radial Clip-Path Reveal
    const treeData = {
      home: {
        title: 'HOME',
        items: [
          { label: 'Home 1 — Flagship Studio', href: '#hero' },
          { label: 'Studio Overview', href: '#about' }
        ]
      },
      work: {
        title: 'WORK',
        items: [
          { label: 'Northwind — Fintech Rebrand', href: '#work' },
          { label: 'LUMEN Architects — WebGL Spaces', href: '#work' },
          { label: 'halcyon. — Hospitality Identity', href: '#work' },
          { label: 'ORBIT° — 3D Product Launch', href: '#work' }
        ]
      },
      studio: {
        title: 'STUDIO',
        items: [
          { label: 'About & Ethos', href: '#about' },
          { label: 'Meet the Team', href: '#team' },
          { label: 'Client Roster', href: '#clients' }
        ]
      },
      services: {
        title: 'SERVICES',
        items: [
          { label: '01 Brand Strategy', href: '#services' },
          { label: '02 Visual Identity', href: '#services' },
          { label: '03 Web Design & Dev', href: '#services' },
          { label: '04 Motion & 3D', href: '#services' },
          { label: '05 Growth & Digital', href: '#services' }
        ]
      },
      journal: {
        title: 'JOURNAL',
        items: [
          { label: 'Why your design system needs a story', href: '#journal' },
          { label: 'Headless WordPress in 2026', href: '#journal' },
          { label: 'Motion with meaning: 7 rules', href: '#journal' }
        ]
      },
      careers: {
        title: 'CAREERS',
        items: [
          { label: 'Senior Creative Developer', href: '#team' },
          { label: 'Motion & 3D Designer', href: '#team' },
          { label: 'Brand Strategist', href: '#team' }
        ]
      },
      contact: {
        title: 'CONTACT',
        items: [
          { label: 'Start a project brief', href: '#contact' },
          { label: 'hello@animo.studio', href: 'mailto:hello@animo.studio' },
          { label: 'Dhaka Studio Hours', href: '#contact' }
        ]
      },
      pages: {
        title: 'PAGES',
        items: [
          { label: 'How We Work (Process)', href: '#process' },
          { label: 'Selected Projects', href: '#work' },
          { label: 'Team Deck', href: '#team' }
        ]
      }
    };

    function renderSubpanel(key) {
      const data = treeData[key] || treeData.home;
      if (subHead) {
        subHead.innerHTML = `${data.title} <sup>${data.items.length}</sup>`;
      }
      if (subList) {
        subList.innerHTML = data.items
          .map((it) => `<a href="${it.href}"><span>${it.label}</span><span>→</span></a>`)
          .join('');
      }
    }

    function setMenuOpen(open) {
      if (!menuDrawer || !menuBtn) return;
      menuDrawer.classList.toggle('is-open', open);
      menuBtn.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);

      const labelSpan = menuBtn.querySelector('.ah-menu-btn__text');
      if (labelSpan) labelSpan.textContent = open ? 'Close' : 'Menu';

      const rect = menuBtn.getBoundingClientRect();
      const ox = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
      const oy = ((rect.top + rect.height / 2) / window.innerHeight) * 100;

      if (typeof gsap !== 'undefined') {
        if (open) {
          gsap.fromTo(
            menuDrawer,
            { clipPath: `circle(0% at ${ox}% ${oy}%)` },
            { clipPath: `circle(155% at ${ox}% ${oy}%)`, duration: 0.95, ease: 'expo.inOut', overwrite: true }
          );
          gsap.fromTo(
            menuLinks,
            { yPercent: 110, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.045, ease: 'expo.out', delay: 0.2 }
          );
        } else {
          gsap.to(menuDrawer, {
            clipPath: `circle(0% at ${ox}% ${oy}%)`,
            duration: 0.75,
            ease: 'expo.inOut',
            overwrite: true
          });
        }
      }
    }

    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        const isOpen = menuDrawer.classList.contains('is-open');
        setMenuOpen(!isOpen);
      });
    }

    menuLinks.forEach((lnk) => {
      lnk.addEventListener('pointerenter', () => {
        menuLinks.forEach((l) => l.classList.remove('is-selected'));
        lnk.classList.add('is-selected');
        renderSubpanel(lnk.getAttribute('data-tree'));
      });
      lnk.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    if (subList) {
      subList.addEventListener('click', (e) => {
        if (e.target.closest('a[href^="#"]')) setMenuOpen(false);
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuDrawer && menuDrawer.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });

    renderSubpanel('home');
  };
})();
