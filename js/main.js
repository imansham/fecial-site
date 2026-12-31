// Mersana — responsive navigation (mobile drawer, services mega menu, sub-accordions)
(() => {
  const DESKTOP_MIN = 1021;
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (!toggle || !nav) return;

  const isDesktop = () => window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`).matches;
  const megaItem = nav.querySelector('.has-mega');
  const megaBtn = megaItem ? megaItem.querySelector('.nav-toggle') : null;
  const megaPanel = megaItem ? megaItem.querySelector('.mega') : null;
  const subToggles = Array.from(nav.querySelectorAll('.mega-toggle'));

  const setSub = (btn, open) => {
    const list = btn.getAttribute('aria-controls')
      ? document.getElementById(btn.getAttribute('aria-controls'))
      : null;
    btn.setAttribute('aria-expanded', String(open));
    if (list) list.classList.toggle('is-open', open);
  };
  const closeSubs = () => subToggles.forEach((btn) => setSub(btn, false));

  const setMega = (open) => {
    if (!megaItem || !megaBtn || !megaPanel) return;
    megaItem.classList.toggle('is-open', open);
    megaPanel.classList.toggle('is-open', open);
    megaBtn.setAttribute('aria-expanded', String(open));
    if (!open) closeSubs();
  };

  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
    if (!open) setMega(false);
  };

  // Mobile drawer
  toggle.addEventListener('click', () => {
    setMenu(!nav.classList.contains('open'));
  });

  // Services button (mega dropdown on desktop, accordion on mobile)
  if (megaBtn) {
    megaBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      if (isDesktop() && megaItem.dataset.hoverOpen === 'true') {
        // A hover already opened the panel; the first click keeps it open.
        delete megaItem.dataset.hoverOpen;
        return;
      }
      setMega(megaBtn.getAttribute('aria-expanded') !== 'true');
    });
  }

  // Hover open/close on desktop only
  if (megaItem && megaBtn) {
    let hoverTimer = null;
    const clearHover = () => {
      if (hoverTimer) {
        clearTimeout(hoverTimer);
        hoverTimer = null;
      }
    };
    megaItem.addEventListener('mouseenter', () => {
      if (!isDesktop()) return;
      clearHover();
      setMega(true);
      megaItem.dataset.hoverOpen = 'true';
    });
    megaItem.addEventListener('mouseleave', () => {
      if (!isDesktop()) return;
      clearHover();
      delete megaItem.dataset.hoverOpen;
      hoverTimer = setTimeout(() => setMega(false), 240);
    });
  }

  // Sub-list accordions inside the mega panel (mobile)
  subToggles.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      setSub(btn, btn.getAttribute('aria-expanded') !== 'true');
    });
  });

  // Close after choosing a link (deferred so in-page anchors still scroll first)
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      window.setTimeout(() => {
        if (isDesktop()) {
          if (megaItem) delete megaItem.dataset.hoverOpen;
          setMega(false);
        } else {
          setMenu(false);
        }
      }, 0);
    });
  });

  // Click outside closes open panels
  document.addEventListener('click', (event) => {
    if (megaItem && megaItem.classList.contains('is-open') && !megaItem.contains(event.target)) {
      setMega(false);
    }
    if (nav.classList.contains('open') && !nav.contains(event.target) && !toggle.contains(event.target)) {
      setMenu(false);
    }
  });

  // Tabbing out of the mega panel closes it
  if (megaItem) {
    megaItem.addEventListener('focusout', (event) => {
      if (!megaItem.classList.contains('is-open')) return;
      const next = event.relatedTarget;
      if (next && !megaItem.contains(next)) setMega(false);
    });
  }

  // Escape closes the nearest open layer
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (megaItem && megaItem.classList.contains('is-open')) {
      const hadFocus = megaItem.contains(document.activeElement);
      setMega(false);
      if (hadFocus && megaBtn) megaBtn.focus();
      return;
    }
    if (nav.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Reset states when crossing the desktop/mobile breakpoint
  window.addEventListener('resize', () => {
    if (isDesktop()) {
      if (nav.classList.contains('open')) setMenu(false);
      else setMega(false);
    } else if (megaItem && megaItem.classList.contains('is-open')) {
      setMega(false);
    }
  });
})();

// Mersana — homepage service finder (progressive enhancement: without JS all
// groups stay visible; with JS the need-based filter is revealed and works).
(() => {
  const finders = document.querySelectorAll('[data-srv-finder]');
  if (!finders.length) return;
  finders.forEach((finder) => {
    const filter = finder.querySelector('[data-srv-filter]');
    const groups = Array.from(finder.querySelectorAll('[data-srv-group]'));
    if (!filter || !groups.length) return;
    const buttons = Array.from(filter.querySelectorAll('[data-srv-filter-btn]'));
    if (!buttons.length) return;

    const apply = (value) => {
      buttons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.srvFilterBtn === value));
      });
      groups.forEach((group) => {
        group.hidden = value !== 'all' && group.dataset.srvGroup !== value;
      });
    };

    const groupFromHash = () => {
      const id = decodeURIComponent((window.location.hash || '').slice(1));
      if (!id) return null;
      const target = document.getElementById(id);
      const group = target ? target.closest('[data-srv-group]') : null;
      return group ? group.dataset.srvGroup : null;
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => apply(btn.dataset.srvFilterBtn));
    });

    const pressed = buttons.find((btn) => btn.getAttribute('aria-pressed') === 'true') || buttons[0];
    filter.hidden = false;
    apply(groupFromHash() || pressed.dataset.srvFilterBtn);

    window.addEventListener('hashchange', () => {
      const fromHash = groupFromHash();
      if (fromHash) apply(fromHash);
    });
  });
})();
