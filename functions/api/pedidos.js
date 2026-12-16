// Guarda cada pedido y su comprobante. Los precios se recalculan aquí con el catálogo vigente.
import { clean, json, loadCatalog, randomId, MAX_FILE_CHARS } from '../../shared/server.js';
import { priceItems, sumLines } from '../../shared/pricing.js';
import { ESTADOS } from '../../shared/defaults.js';

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'La base de datos no está configurada.' }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Pedido ilegible.' }, 400); }

  const ticket = clean(body.ticket, 40);
  if (!/^SWE-\d{6}-[A-Z0-9]{4}$/.test(ticket)) return json({ error: 'Ticket inválido.' }, 400);

  const catalog = await loadCatalog(env.DB);
  const lines = priceItems(body.items, catalog);
  if (!lines.length) return json({ error: 'El pedido no tiene productos disponibles.' }, 400);

  const c = body.customer || {};
  if (!clean(c.name) || !clean(c.phone)) return json({ error: 'Faltan datos de envío.' }, 400);

  const dataUrl = String(body.receipt?.dataUrl || '');
  if (!/^data:(image\/jpeg|image\/png|image\/webp|application\/pdf);base64,/.test(dataUrl)) return json({ error: 'Comprobante inválido.' }, 400);
  if (dataUrl.length > MAX_FILE_CHARS) return json({ error: 'El comprobante pesa demasiado.' }, 413);

  const national = body.national === true;
  const sums = sumLines(lines, national ? Number(catalog.config.envio_nacional) || 0 : 0);
  const key = randomId(18);
  const now = new Date().toISOString();

  try {
    await env.DB.prepare(`INSERT INTO pedidos (ticket, creado, nombre, cedula, celular, correo, departamento, ciudad, direccion, barrio, indicaciones,
      envio_nacional, productos, subtotal, envio, total, metodo_pago, comprobante_clave, comprobante_tipo, comprobante, estado, historial, actualizado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(ticket) DO UPDATE SET comprobante = excluded.comprobante, comprobante_tipo = excluded.comprobante_tipo, comprobante_clave = excluded.comprobante_clave`)
      .bind(ticket, now, clean(c.name, 120), clean(c.doc, 20), clean(c.phone, 20), clean(c.email, 120),
        clean(c.department, 60), clean(c.city, 80), clean(c.address, 200), clean(c.neighborhood, 80), clean(c.notes, 300),
        national ? 1 : 0, JSON.stringify(lines), sums.subtotal, sums.envio, sums.total, body.method === 'breb' ? 'Bre-B' : 'Nequi',
        key, dataUrl.slice(5, dataUrl.indexOf(';')), dataUrl, ESTADOS[0], JSON.stringify([{ estado: ESTADOS[0], fecha: now }]), now)
      .run();
  } catch (err) {
    return json({ error: 'No se pudo guardar el pedido.', detail: String(err?.message || err) }, 500);
  }

  const origin = new URL(request.url).origin;
  return json({
    ok: true, ticket, lines, ...sums,
    receiptUrl: `${origin}/api/comprobante/${ticket}?k=${key}`,
    trackUrl: `${origin}/?pedido=${ticket}`,
  });
}
