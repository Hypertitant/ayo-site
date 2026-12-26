/* Effets au scroll de l'accueil — désactivés si l'utilisateur réduit les animations */
(() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sceneProgress = scene => {
    const stage = scene.querySelector('.pin-stage');
    const span = Math.max(1, scene.offsetHeight - stage.getBoundingClientRect().height);
    return clamp(-scene.getBoundingClientRect().top / span);
  };

  const intro = document.querySelector('.intro');
  const journey = document.querySelector('.journey');
  const guardians = document.querySelector('.guardians');
  const words = document.querySelector('.words');
  if (!intro || !journey || !guardians || !words) return;

  const digit = intro.querySelector('.digit-draw');
  const introStage = intro.querySelector('.pin-stage');
  const digitLen = digit.getTotalLength();
  digit.style.strokeDasharray = digitLen;

  const journeyStage = journey.querySelector('.pin-stage');
  const track = journey.querySelector('.journey-track');
  const stops = [...track.querySelectorAll('.stop')];
  const cards = [...guardians.querySelectorAll('.g-card')];
  const wordItems = [...words.querySelectorAll('.word')];

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const drawStatic = () => {
    digit.style.strokeDashoffset = 0;
    introStage.style.setProperty('--draw', '1');
    introStage.style.setProperty('--ayo', '1');
    track.style.transform = 'none';
    journeyStage.style.backgroundColor = '';
    journeyStage.style.setProperty('--jp', '0');
    journey.querySelectorAll('.layer').forEach(l => l.style.setProperty('--shift', '0px'));
    cards.forEach(c => { c.classList.add('is-in'); c.style.setProperty('--reveal', '1'); });
    wordItems.forEach(w => { w.classList.add('is-lit'); w.removeAttribute('aria-current'); });
  };

  const render = () => {
    if (reduced.matches) { drawStatic(); return; }

    /* 1. Accueil épinglé : le grand chiffre se trace, puis Ayo apparaît */
    const pi = sceneProgress(intro);
    const draw = clamp((pi - 0.02) / 0.48);
    const ayo = clamp((pi - 0.52) / 0.30);
    digit.style.strokeDashoffset = digitLen * (1 - draw);
    introStage.style.setProperty('--draw', draw.toFixed(3));
    introStage.style.setProperty('--ayo', ayo.toFixed(3));

    /* 2 & 4. Voyage horizontal + couleur plein écran par lieu */
    const pj = sceneProgress(journey);
    const maxShift = Math.max(0, track.scrollWidth - journeyStage.clientWidth);
    track.style.transform = `translate3d(${(-pj * maxShift).toFixed(1)}px,0,0)`;
    journeyStage.style.setProperty('--jp', pj.toFixed(4));
    const active = stops[Math.min(stops.length - 1, Math.round(pj * (stops.length - 1)))];
    if (active) journeyStage.style.backgroundColor = getComputedStyle(active).backgroundColor;

    /* 3. Parallaxe en couches plates : ciel, village, eau */
    const stageRect = journeyStage.getBoundingClientRect();
    const midX = stageRect.left + stageRect.width / 2;
    stops.forEach(stop => {
      const r = stop.getBoundingClientRect();
      const local = clamp((midX - (r.left + r.width / 2)) / Math.max(1, r.width), -1, 1);
      stop.querySelectorAll('.layer').forEach(layer => {
        const speed = Number(layer.dataset.speed || 0);
        layer.style.setProperty('--shift', `${(local * speed * 150).toFixed(1)}px`);
      });
    });

    /* 5. Les gardiens surgissent et s'empilent comme des cartes */
    const activeCards = cards.filter(c => getComputedStyle(c).display !== 'none');
    const n = activeCards.length;
    const pg = sceneProgress(guardians);
    activeCards.forEach((card, i) => {
      const r = clamp((pg - (i / n) * 0.82) / 0.28);
      card.classList.toggle('is-in', r > 0);
      card.style.setProperty('--reveal', r.toFixed(3));
      card.style.setProperty('--z', String(i + 1));
      card.style.setProperty('--ox', `${((i - (n - 1) / 2) * 7).toFixed(0)}px`);
      card.style.setProperty('--oy', `${((n - 1 - i) * 12).toFixed(0)}px`);
      card.style.setProperty('--tilt', `${((i - (n - 1) / 2) * 4).toFixed(1)}deg`);
    });
    cards.filter(c => getComputedStyle(c).display === 'none').forEach(c => c.classList.remove('is-in'));

    /* 6. « Trace », « Calcule », « Réveille » s'allument à tour de rôle */
    const pw = sceneProgress(words);
    const lit = Math.min(wordItems.length - 1, Math.floor(pw * wordItems.length));
    wordItems.forEach((w, i) => {
      w.classList.toggle('is-lit', i === lit);
      if (i === lit) w.setAttribute('aria-current', 'step');
      else w.removeAttribute('aria-current');
    });
  };

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; render(); });
  };

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  reduced.addEventListener('change', schedule);
  render();
})();
