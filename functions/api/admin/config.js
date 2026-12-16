// Textos, fotos de la página, número de WhatsApp, envío y datos de pago.
import { json, loadConfig } from '../../../shared/server.js';
import { DEFAULT_CONFIG } from '../../../shared/defaults.js';

export async function onRequestPut({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Datos ilegibles.' }, 400); }
  const entries = Object.entries(body || {}).filter(([k]) => Object.hasOwn(DEFAULT_CONFIG, k));
  if (body.whatsapp !== undefined) {
    const wa = String(body.whatsapp).replace(/\D/g, '');
    const full = wa.length === 10 ? `57${wa}` : wa;
    if (!/^573\d{9}$/.test(full)) return json({ error: 'El WhatsApp debe ser un celular colombiano de 10 dígitos que empiece por 3.' }, 400);
    entries.splice(entries.findIndex(([k]) => k === 'whatsapp'), 1, ['whatsapp', full]);
  }
  const stmt = env.DB.prepare('INSERT INTO config (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor');
  if (entries.length) await env.DB.batch(entries.map(([k, v]) => stmt.bind(k, JSON.stringify(typeof DEFAULT_CONFIG[k] === 'number' ? Number(v) || 0 : String(v ?? '').slice(0, 2000)))));
  return json({ ok: true, config: await loadConfig(env.DB) });
}
