// Reuse the desktop links so the two menus stay in sync.
(() => {
  const header = document.querySelector('.site-header');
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
      if (!header.contains(event.target) || (type === 'click' && event.target.closest('a'))) setMenu(false);
    });
  }
  matchMedia('(max-width: 960px)').addEventListener('change', () => setMenu(false));
})();
