const APK_URL = 'https://github.com/Hypertitant/ayo-site/releases/latest/download/app-release.apk';
const $ = i => document.getElementById(i);
const say = t => { $('msg').textContent = t; };
async function api(url, body, key) {
  const r = await fetch(url, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(key ? { 'x-admin-key': key } : {}) }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Service indisponible, réessayez.');
  return j;
}
const card = (title, text) => { const a = document.createElement('article'), h = document.createElement('h3'), p = document.createElement('p'); h.textContent = title; p.textContent = text; a.append(h, p); return a; };
document.querySelectorAll('[data-src]').forEach(b => b.onclick = () => { b.closest('article').querySelector('.face').src = b.dataset.src; });
if ($('apk') && APK_URL) { const a = $('apk'); a.href = APK_URL; a.textContent = 'Télécharger l’APK'; a.removeAttribute('aria-disabled'); }

if ($('f')) {
  $('f').onsubmit = async e => {
    e.preventDefault();
    try {
      const fd = new FormData(e.target);
      const r = await fetch('https://silentforms.com/api/submit', { method: 'POST', body: fd, redirect: 'manual' });
      if (r.type !== 'opaqueredirect' && !r.ok) throw new Error('Service indisponible, réessayez.');
      e.target.reset();
      say('Merci ! Votre message a bien été envoyé.');
    } catch (x) { say(x.message); }
  };
  api('/api/avis').then(j => j.items.forEach(a => $('list').append(card('\u2605'.repeat(a.note) + '\u2606'.repeat(5 - a.note) + ' ' + (a.name || 'Anonyme'), a.text)))).catch(() => {});
}
if ($('pads')) {
  let number, boxes;
  const next = () => {
    number = String(Math.floor(Math.random() * [10, 100, 1000][Math.floor(Math.random() * 3)]));
    $('n').textContent = number; $('pads').textContent = '';
    boxes = [...number].map(() => {
      const c = document.createElement('canvas'), x = c.getContext('2d'), strokes = []; let s = null;
      c.width = 180; c.height = 220; x.strokeStyle = '#fff3c4'; x.lineWidth = 10; x.lineCap = 'round';
      const at = e => { const r = c.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 180 / r.width), Math.round((e.clientY - r.top) * 220 / r.height)]; };
      c.onpointerdown = e => { s = [at(e)]; strokes.push(s); c.setPointerCapture(e.pointerId); };
      c.onpointermove = e => { if (!s) return; const p = at(e); x.beginPath(); x.moveTo(...s[s.length - 1]); x.lineTo(...p); x.stroke(); s.push(p); };
      c.onpointerup = c.onpointercancel = () => { s = null; };
      $('pads').append(c); return strokes;
    });
  };
  $('clear').onclick = next;
  $('send').onclick = async () => {
    if (!$('ok').checked) return say("Cochez la case d'autorisation.");
    if (boxes.some(b => !b.length)) return say('Remplis toutes les cases.');
    try {
      const traces = boxes.map((strokes, i) => ({ label: +number[i], number, source: 'site', strokes }));
      const fd = new FormData();
      fd.append('accessKey', '795049831ebc445c16bdec3cc2b4b6c1f00aa07e03c3d7d822eedaebd82b117f');
      fd.append('number', number);
      fd.append('trace_count', String(traces.length));
      fd.append('traces', JSON.stringify(traces));
      const r = await fetch('https://silentforms.com/api/submit', { method: 'POST', body: fd, redirect: 'manual' });
      if (r.type !== 'opaqueredirect' && !r.ok) throw new Error('Service indisponible, réessayez.');
      say('Merci !');
      next();
    } catch (x) { say(x.message); }
  };
  next();
}

if ($('key')) {
  const key = () => $('key').value;
  const load = async () => {
    try {
      const j = await api('/api/avis?all=1', null, key()); $('list').textContent = '';
      j.items.forEach(a => { const c = card(`${a.kind} · ${a.note}/5 · ${a.name || 'Anonyme'}`, a.text);
        for (const [action, label] of [['publier', a.public ? 'Masquer' : 'Publier'], ['supprimer', 'Supprimer']]) {
          const b = document.createElement('button'); b.textContent = label;
          b.onclick = async () => { await api('/api/avis', { action, id: a.id }, key()); load(); }; c.append(b); }
        $('list').append(c); });
      say(`${j.items.length} message(s)`);
    } catch (x) { say(x.message); }
  };
  $('load').onclick = load;
  $('export').onclick = async () => {
    try { const j = await api('/api/traces', null, key()), a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([j.lines.join('\n')])); a.download = 'traces.jsonl'; a.click(); say(`${j.lines.length} tracé(s) exporté(s)`);
    } catch (x) { say(x.message); }
  };
  $('file').onchange = async e => {
    try { const all = (await e.target.files[0].text()).split('\n').filter(Boolean).map(l => ({ ...JSON.parse(l), source: 'jeu' })); let n = 0;
      for (let i = 0; i < all.length; i += 50) { await api('/api/traces', { traces: all.slice(i, i + 50) }, key()); n += Math.min(50, all.length - i); say(`${n} tracé(s) importé(s)`); }
    } catch (x) { say(x.message); }
  };
}
