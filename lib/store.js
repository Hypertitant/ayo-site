import { createHash, timingSafeEqual } from 'node:crypto';

export async function redis(...cmd) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Stockage non configuré');
  const r = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || 'Erreur de stockage');
  return j.result;
}

export function isAdmin(req) {
  const h = v => createHash('sha256').update(String(v || '')).digest();
  return Boolean(process.env.ADMIN_KEY) && timingSafeEqual(h(req.headers['x-admin-key']), h(process.env.ADMIN_KEY));
}

/** Au plus `max` envois par heure et par adresse. */
export async function limit(req, name, max) {
  const ip = String(req.headers['x-forwarded-for'] || 'local').split(',')[0];
  const key = `lim:${name}:${createHash('sha256').update(ip).digest('hex').slice(0, 16)}`;
  const n = await redis('INCR', key);
  if (n === 1) await redis('EXPIRE', key, 3600);
  return n <= max;
}
