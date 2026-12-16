// Crear, editar y borrar productos, categorías, combos, promociones y banners.
import { json } from '../../../shared/server.js';
import { TABLES, parseRow, toDbValue } from '../../../shared/tables.js';

const table = (params) => (Object.hasOwn(TABLES, params.coleccion) ? params.coleccion : null);

export async function onRequestPut({ request, env, params }) {
  const name = table(params);
  if (!name) return json({ error: 'Sección desconocida.' }, 404);
  let item;
  try { item = await request.json(); } catch { return json({ error: 'Datos ilegibles.' }, 400); }
  const id = String(item.id || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').slice(0, 60);
  if (!id) return json({ error: 'Falta el identificador.' }, 400);
  if (item.nombre !== undefined && !String(item.nombre).trim()) return json({ error: 'Escribe un nombre.' }, 400);

  const cols = Object.keys(TABLES[name]);
  const values = cols.map((c) => (c === 'id' ? id : toDbValue(TABLES[name][c], item[c])));
  await env.DB.prepare(`INSERT INTO ${name} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})
    ON CONFLICT(id) DO UPDATE SET ${cols.filter((c) => c !== 'id').map((c) => `${c} = excluded.${c}`).join(', ')}`)
    .bind(...values).run();
  const saved = await env.DB.prepare(`SELECT * FROM ${name} WHERE id = ?`).bind(id).first();
  return json({ ok: true, item: parseRow(name, saved) });
}

export async function onRequestDelete({ request, env, params }) {
  const name = table(params);
  if (!name) return json({ error: 'Sección desconocida.' }, 404);
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return json({ error: 'Falta el identificador.' }, 400);
  if (name === 'categorias') {
    const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM productos WHERE categoria = ?').bind(id).first();
    if (n > 0) return json({ error: `Esta categoría tiene ${n} productos. Muévelos a otra categoría antes de borrarla.` }, 409);
  }
  await env.DB.prepare(`DELETE FROM ${name} WHERE id = ?`).bind(id).run();
  return json({ ok: true });
}
