// El cliente consulta su pedido con el ticket y el celular que registró.
import { json } from '../../shared/server.js';

const digits = (v) => String(v || '').replace(/\D/g, '').slice(-10);

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ error: 'Base de datos no configurada.' }, 503);
  const url = new URL(request.url);
  const ticket = String(url.searchParams.get('ticket') || '').trim().toUpperCase();
  const phone = digits(url.searchParams.get('celular'));
  if (!ticket || phone.length < 10) return json({ error: 'Escribe el ticket y el celular del pedido.' }, 400);

  const row = await env.DB.prepare(`SELECT ticket, creado, nombre, celular, ciudad, departamento, envio_nacional, productos, subtotal, envio, total,
    estado, historial, guia_empresa, guia_numero, guia_archivo, actualizado FROM pedidos WHERE ticket = ?`).bind(ticket).first();
  if (!row || digits(row.celular) !== phone) return json({ error: 'No encontramos un pedido con ese ticket y ese celular.' }, 404);

  const parse = (v) => { try { return JSON.parse(v || '[]'); } catch { return []; } };
  return json({
    ticket: row.ticket, creado: row.creado, nombre: String(row.nombre || '').split(' ')[0], ciudad: row.ciudad, departamento: row.departamento,
    envioNacional: !!row.envio_nacional, productos: parse(row.productos), subtotal: row.subtotal, envio: row.envio, total: row.total,
    estado: row.estado, historial: parse(row.historial), guiaEmpresa: row.guia_empresa || '', guiaNumero: row.guia_numero || '',
    guiaUrl: row.guia_archivo ? `/api/archivo/${row.guia_archivo}` : '', actualizado: row.actualizado,
  });
}
