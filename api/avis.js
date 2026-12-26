import { randomUUID } from 'node:crypto';
import { redis, isAdmin, limit } from '../lib/store.js';

const all = async () => {
  const flat = await redis('HGETALL', 'avis') || [];
  return flat.filter((_, i) => i % 2).map(v => JSON.parse(v)).sort((a, b) => b.date - a.date);
};

export default async function handler(req, res) {
  try {
    const admin = isAdmin(req);
    if (req.method === 'GET') {
      if (req.query?.all && !admin) return res.status(401).json({ error: 'Clé refusée' });
      const items = await all();
      return res.status(200).json({ items: req.query?.all ? items : items.filter(a => a.public).slice(0, 30) });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode refusée' });
    const b = req.body || {};
    if (b.action) {
      if (!admin) return res.status(401).json({ error: 'Clé refusée' });
      if (b.action === 'supprimer') await redis('HDEL', 'avis', String(b.id));
      else {
        const raw = await redis('HGET', 'avis', String(b.id));
        if (raw) { const a = JSON.parse(raw); a.public = !a.public; await redis('HSET', 'avis', a.id, JSON.stringify(a)); }
      }
      return res.status(200).json({ ok: true });
    }
    if (b.site) return res.status(201).json({ ok: true }); // piège à robots
    const text = String(b.text || '').trim(), note = Number(b.note);
    if (text.length < 3 || text.length > 1000 || ![1, 2, 3, 4, 5].includes(note)) return res.status(400).json({ error: 'Message invalide' });
    if (!await limit(req, 'avis', 5)) return res.status(429).json({ error: 'Trop d’envois, réessayez plus tard.' });
    const id = randomUUID();
    await redis('HSET', 'avis', id, JSON.stringify({ id, date: Date.now(), public: false, note, text, kind: b.kind === 'proposition' ? 'proposition' : 'avis', name: String(b.name || '').slice(0, 40) }));
    return res.status(201).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(503).json({ error: 'Stockage indisponible' });
  }
}
