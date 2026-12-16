// Catálogo público: productos, categorías, combos, promociones, banners y textos activos.
import { json, loadCatalog } from '../../shared/server.js';

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: 'Base de datos no configurada.' }, 503);
  const catalog = await loadCatalog(env.DB);
  return json(catalog, 200, { 'Cache-Control': 'public, max-age=20' });
}
