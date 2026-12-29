// Reuse the desktop links so the two menus stay in sync.
(() => {
  const header = document.querySelector('.site-header');
  const servers = header.querySelector('.server-switcher');
  servers.addEventListener('keydown', event => {
    if (event.key === 'Escape' && servers.open) {
      event.stopPropagation();
      servers.open = false;
      servers.querySelector('summary').focus();
    }
  });
  for (const type of ['click', 'focusin']) {
    document.addEventListener(type, event => {
      if (!servers.contains(event.target)) servers.open = false;
    });
  }

  // The wiki has its own mobile sidebar.
  if (header.querySelector('.menu-toggle')) return;

  const nav = header.querySelector('.header-nav');
  const actions = header.querySelector('.header-actions');
  const toggle = document.createElement('button');
  toggle.className = 'site-menu-toggle';
  toggle.type = 'button';
  toggle.textContent = 'Menu';
  nav.id = 'primary-navigation';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.setAttribute('aria-expanded', 'false');
  for (const link of actions.querySelectorAll('a')) {
    const item = link.cloneNode(true);
    item.className = 'mobile-link';
    item.textContent = link.textContent.trim();
    nav.append(item);
  }
  actions.append(toggle);
  function setMenu(open) {
    if (open) servers.open = false;
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
    if (open) nav.querySelector('a').focus();
  }
  toggle.onclick = () => setMenu(!header.classList.contains('menu-open'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('menu-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  for (const type of ['click', 'focusin']) {
    document.addEventListener(type, event => {
      if (!header.classList.contains('menu-open')) return;
      if (servers.contains(event.target) || !header.contains(event.target) || (type === 'click' && event.target.closest('a'))) setMenu(false);
    });
  }
  matchMedia('(max-width: 960px)').addEventListener('change', () => setMenu(false));
})();
