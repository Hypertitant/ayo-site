/* Habillage immersif de la démo : lecture de l'état affiché, sans toucher au jeu */
(() => {
  const $ = i => document.getElementById(i);
  const sel = $('sel'), arena = $('arena'), place = $('arena-place'), count = $('arena-count'), combo = $('arena-combo'), msg = $('msg'), h1 = $('h1');
  const stops = [...document.querySelectorAll('.film-stop')];
  if (!sel || !arena) return;

  const sync = () => {
    const opt = sel.selectedOptions[0];
    const here = opt?.parentElement?.label || '';
    place.textContent = here;
    count.textContent = `${sel.selectedIndex + 1} / ${sel.options.length}`;
    stops.forEach(s => s.classList.toggle('is-current', s.textContent === here));
    const c = +(h1.textContent.match(/×(\d+)/)?.[1] || 0);
    combo.textContent = c > 1 ? `×${c} combo` : '';
  };

  sel.addEventListener('change', () => setTimeout(sync, 0));
  new MutationObserver(sync).observe(h1, { childList: true, subtree: true, characterData: true });
  sync();

  /* Les lieux du voyage sélectionnent le premier gardien du lieu */
  stops.forEach(s => {
    s.addEventListener('click', () => {
      const group = [...sel.querySelectorAll('optgroup')].find(g => g.label === s.textContent);
      if (!group?.firstElementChild) return;
      sel.value = group.firstElementChild.value;
      sel.dispatchEvent(new Event('change'));
    });
  });

  /* Réactions visuelles plates selon le message affiché par le jeu */
  let flashTimer;
  const flash = (kind, text) => {
    if (!text) return;
    arena.classList.remove('flash-hero', 'flash-foe', 'flash-miss');
    if (text.startsWith('−') || text.includes('Bouclier levé')) kind = 'flash-hero';
    else if (text.includes('pas bien lu')) kind = 'flash-miss';
    else if (text.includes(' !')) kind = 'flash-foe';
    else return;
    void arena.offsetWidth;
    arena.classList.add(kind);
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => arena.classList.remove(kind), 340);
  };
  new MutationObserver(() => flash(null, msg.textContent)).observe(msg, { childList: true, subtree: true, characterData: true });

  /* Raccourcis clavier : déclenchent les boutons existants, aucune règle modifiée */
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('menu-open')) return;
    if (e.target instanceof Element && e.target.closest('input, select, textarea, button')) return;
    const moves = [...document.querySelectorAll('#moves button')];
    if (/^[1-5]$/.test(e.key) && moves[+e.key - 1] && !moves[+e.key - 1].disabled) {
      e.preventDefault();
      moves[+e.key - 1].click();
    } else if (e.key === 'Enter') {
      const b = [...document.querySelectorAll('#act button')].find(x => x.textContent === 'Valider' || x.textContent === '<' || x.textContent === '=' || x.textContent === '>');
      if (b) { e.preventDefault(); b.click(); }
    } else if (e.key === 'Escape') {
      const b = [...document.querySelectorAll('#act button')].find(x => x.textContent === 'Effacer');
      if (b) { e.preventDefault(); b.click(); }
    }
  });
})();
