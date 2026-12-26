import { redis, isAdmin, limit } from '../lib/store.js';

const valid = t => t && Number.isInteger(t.label) && t.label >= 0 && t.label <= 9
  && Array.isArray(t.strokes) && t.strokes.length > 0 && t.strokes.length <= 20
  && t.strokes.every(s => Array.isArray(s) && s.length <= 600 && s.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)));

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      if (!isAdmin(req)) return res.status(401).json({ error: 'Clé refusée' });
      // Par blocs, pour rester sous la taille maximale d'une réponse Redis.
      const total = await redis('LLEN', 'traces'), lines = [];
      for (let i = 0; i < total; i += 500) lines.push(...await redis('LRANGE', 'traces', i, i + 499));
      return res.status(200).json({ lines });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode refusée' });
    const list = req.body?.traces;
    if (!Array.isArray(list) || !list.length || list.length > 50 || !list.every(valid)) return res.status(400).json({ error: 'Tracés invalides' });
    if (!isAdmin(req) && !await limit(req, 'traces', 100)) return res.status(429).json({ error: 'Trop d’envois, réessayez plus tard.' });
    const rows = list.map(t => JSON.stringify({ label: t.label, read: t.read ?? null, guide: !!t.guide, number: String(t.number ?? '').slice(0, 4), source: t.source === 'jeu' ? 'jeu' : 'site', strokes: t.strokes }));
    await redis('RPUSH', 'traces', ...rows);
    return res.status(201).json({ saved: rows.length });
  } catch (e) {
    console.error(e);
    return res.status(503).json({ error: 'Stockage indisponible' });
  }
}
