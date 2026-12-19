document.addEventListener('click', function (event) {
  const menuBtn = event.target.closest('[data-cp-menu-btn]');
  if (menuBtn) {
    const header = menuBtn.closest('[data-cp-header]');
    const mobileNav = header && header.querySelector('[data-cp-mobile-nav]');
    if (!mobileNav) return;

    const isOpen = mobileNav.hidden;
    mobileNav.hidden = !isOpen;
    mobileNav.classList.toggle('is-open', isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    return;
  }

  const dropdownBtn = event.target.closest('[data-cp-dropdown-btn]');
  if (dropdownBtn) {
    const item = dropdownBtn.closest('[data-cp-dropdown]');
    const menu = item && item.querySelector('[data-cp-dropdown-menu]');
    if (!menu) return;

    const willOpen = menu.hidden;
    document.querySelectorAll('[data-cp-dropdown]').forEach(function (other) {
      const otherMenu = other.querySelector('[data-cp-dropdown-menu]');
      const otherBtn = other.querySelector('[data-cp-dropdown-btn]');
      if (otherMenu) otherMenu.hidden = true;
      if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
    });

    menu.hidden = !willOpen;
    dropdownBtn.setAttribute('aria-expanded', String(willOpen));
    return;
  }

  document.querySelectorAll('[data-cp-dropdown]').forEach(function (item) {
    const menu = item.querySelector('[data-cp-dropdown-menu]');
    const btn = item.querySelector('[data-cp-dropdown-btn]');
    if (menu) menu.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });

  if (!event.target.closest('[data-cp-mobile-nav]')) {
    document.querySelectorAll('[data-cp-mobile-nav]').forEach(function (nav) {
      nav.hidden = true;
      nav.classList.remove('is-open');
    });
    document.querySelectorAll('[data-cp-menu-btn]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
    });
  }
});

document.addEventListener('keydown', function (event) {
  if (event.key !== 'Escape') return;

  document.querySelectorAll('[data-cp-mobile-nav]').forEach(function (nav) {
    nav.hidden = true;
    nav.classList.remove('is-open');
  });
  document.querySelectorAll('[data-cp-menu-btn]').forEach(function (btn) {
    btn.setAttribute('aria-expanded', 'false');
  });
  document.querySelectorAll('[data-cp-dropdown]').forEach(function (item) {
    const menu = item.querySelector('[data-cp-dropdown-menu]');
    const btn = item.querySelector('[data-cp-dropdown-btn]');
    if (menu) menu.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
});