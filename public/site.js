/* Menu commun + transition de chargement entre les pages */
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

  /* Effet flat de chargement : aplat jaune, puis violet + symbole d'Ayo */
  const loader = document.querySelector('.page-loader');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let leaving = false;

  if (loader) {
    addEventListener('pageshow', e => {
      if (!e.persisted) return;
      loader.classList.remove('is-active', 'is-covering');
      loader.hidden = true;
      leaving = false;
    });

    document.addEventListener('click', e => {
      if (leaving || reduced.matches || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      if (url.hash && url.pathname === location.pathname) return;

      e.preventDefault();
      close();
      leaving = true;
      loader.hidden = false;
      loader.classList.add('is-active');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        loader.classList.add('is-covering');
        setTimeout(() => location.assign(url.href), 300);
      }));
    });
  }
})();

/* Vercel Web Analytics (site statique, pas de package React) */
(() => {
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  const s = document.createElement('script');
  s.defer = true;
  s.src = '/_vercel/insights/script.js';
  document.head.appendChild(s);
})();
