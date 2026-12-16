// Lista de pedidos y cambio de estado / guía de envío.
import { clean, json } from '../../../shared/server.js';
import { ESTADOS } from '../../../shared/defaults.js';

const parse = (v) => { try { return JSON.parse(v || '[]'); } catch { return []; } };

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const estado = url.searchParams.get('estado');
  const q = `%${(url.searchParams.get('q') || '').trim()}%`;
  const where = ['(ticket LIKE ? OR nombre LIKE ? OR celular LIKE ? OR ciudad LIKE ?)'];
  const binds = [q, q, q, q];
  if (estado && ESTADOS.includes(estado)) { where.push('estado = ?'); binds.push(estado); }
  const { results } = await env.DB.prepare(`SELECT ticket, creado, nombre, cedula, celular, correo, departamento, ciudad, direccion, barrio, indicaciones,
    envio_nacional, productos, subtotal, envio, total, metodo_pago, comprobante_clave, comprobante_tipo, estado, historial, guia_empresa, guia_numero,
    guia_archivo, nota_admin, actualizado FROM pedidos WHERE ${where.join(' AND ')} ORDER BY creado DESC LIMIT 300`).bind(...binds).all();
  const { results: counts } = await env.DB.prepare('SELECT estado, COUNT(*) AS n FROM pedidos GROUP BY estado').all();
  return json({
    conteo: Object.fromEntries(counts.map((c) => [c.estado, c.n])),
    pedidos: results.map((r) => ({
      ...r, productos: parse(r.productos), historial: parse(r.historial), comprobante_clave: undefined,
      comprobanteUrl: `/api/comprobante/${r.ticket}?k=${r.comprobante_clave}`,
      guiaUrl: r.guia_archivo ? `/api/archivo/${r.guia_archivo}` : '',
    })),
  });
}

export async function onRequestPatch({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Datos ilegibles.' }, 400); }
  const row = await env.DB.prepare('SELECT estado, historial FROM pedidos WHERE ticket = ?').bind(clean(body.ticket, 40)).first();
  if (!row) return json({ error: 'Pedido no encontrado.' }, 404);
  const estado = ESTADOS.includes(body.estado) ? body.estado : row.estado;
  const now = new Date().toISOString();
  const historial = parse(row.historial);
  if (estado !== row.estado) historial.push({ estado, fecha: now });
  const guiaArchivo = body.guia_archivo === null ? null : clean(body.guia_archivo, 40) || null;
  await env.DB.prepare(`UPDATE pedidos SET estado = ?, historial = ?, guia_empresa = ?, guia_numero = ?, guia_archivo = ?, nota_admin = ?, actualizado = ?
    WHERE ticket = ?`).bind(estado, JSON.stringify(historial), clean(body.guia_empresa, 80), clean(body.guia_numero, 80), guiaArchivo,
    clean(body.nota_admin, 1000), now, clean(body.ticket, 40)).run();
  return json({ ok: true, estado, historial, actualizado: now });
}
