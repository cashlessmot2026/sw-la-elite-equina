// Guarda cada pedido y su comprobante de pago en la base de datos D1 de Cloudflare.
const PRICE = 45000;
const NATIONAL_SHIPPING = 20000;
const MAX_RECEIPT_CHARS = 1_500_000; // D1 admite filas de hasta 2 MB
const VALID_IDS = new Set([
  'aventurero-negra', 'aventurero-gamuza', 'la-cumbre-cafe', 'firma-negra', 'parche-negra-dorada',
  'parche-azul', 'parche-roja', 'parche-arena', 'parche-crema', 'parche-total-black',
]);

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});
const text = (v, max = 200) => String(v ?? '').trim().slice(0, max);

function randomKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return btoa(String.fromCharCode(...bytes)).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' }[c]));
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'La base de datos no está configurada.' }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Pedido ilegible.' }, 400); }

  const ticket = text(body.ticket, 40);
  if (!/^SWE-\d{6}-[A-Z0-9]{4}$/.test(ticket)) return json({ error: 'Ticket inválido.' }, 400);

  const items = Array.isArray(body.items) ? body.items
    .filter((i) => VALID_IDS.has(i?.id))
    .map((i) => ({ id: i.id, nombre: text(i.name, 80), color: text(i.color, 80), cantidad: Math.max(1, Math.min(50, parseInt(i.qty, 10) || 1)) }))
    : [];
  if (!items.length) return json({ error: 'El pedido no tiene gorras.' }, 400);

  const c = body.customer || {};
  if (!text(c.name) || !text(c.phone)) return json({ error: 'Faltan datos de envío.' }, 400);

  const receipt = body.receipt || {};
  const dataUrl = String(receipt.dataUrl || '');
  if (!/^data:(image\/jpeg|image\/png|image\/webp|application\/pdf);base64,/.test(dataUrl)) return json({ error: 'Comprobante inválido.' }, 400);
  if (dataUrl.length > MAX_RECEIPT_CHARS) return json({ error: 'El comprobante pesa demasiado.' }, 413);

  // Los valores se recalculan aquí: el precio no depende de lo que envíe el navegador.
  const national = body.national === true;
  const units = items.reduce((t, i) => t + i.cantidad, 0);
  const subtotal = units * PRICE;
  const shipping = national ? NATIONAL_SHIPPING : 0;
  const key = randomKey();

  try {
    await env.DB.prepare(`INSERT INTO pedidos (ticket, creado, nombre, cedula, celular, correo, departamento, ciudad, direccion, barrio, indicaciones,
      envio_nacional, productos, subtotal, envio, total, metodo_pago, comprobante_clave, comprobante_tipo, comprobante)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(ticket) DO UPDATE SET comprobante = excluded.comprobante, comprobante_tipo = excluded.comprobante_tipo, comprobante_clave = excluded.comprobante_clave`)
      .bind(ticket, new Date().toISOString(), text(c.name, 120), text(c.doc, 20), text(c.phone, 20), text(c.email, 120),
        text(c.department, 60), text(c.city, 80), text(c.address, 200), text(c.neighborhood, 80), text(c.notes, 300),
        national ? 1 : 0, JSON.stringify(items), subtotal, shipping, subtotal + shipping, body.method === 'breb' ? 'Bre-B' : 'Nequi',
        key, dataUrl.slice(5, dataUrl.indexOf(';')), dataUrl)
      .run();
  } catch (err) {
    return json({ error: 'No se pudo guardar el pedido.', detail: String(err?.message || err) }, 500);
  }

  const origin = new URL(request.url).origin;
  return json({ ok: true, ticket, total: subtotal + shipping, receiptUrl: `${origin}/api/comprobante/${ticket}?k=${key}` });
}
