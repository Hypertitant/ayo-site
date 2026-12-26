/* Menu commun : hamburger à trois traits -> croix, panneau plein écran */
(() => {
  const btn = document.querySelector('.menu-toggle');
  const panel = document.getElementById('menu-panel');
  if (!btn || !panel) return;

  const open = () => {
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-label', 'Fermer le menu');
    document.body.classList.add('menu-open');
    const first = panel.querySelector('a');
    if (first) first.focus();
  };
  const close = (restore = false) => {
    if (panel.hidden) return;
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Ouvrir le menu');
    document.body.classList.remove('menu-open');
    if (restore) btn.focus();
  };

  btn.addEventListener('click', () => panel.hidden ? open() : close());
  panel.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(true); });

  const here = location.pathname.replace(/index\.html$/, '') || '/';
  panel.querySelectorAll('a[href]').forEach(a => {
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
  });
})();
