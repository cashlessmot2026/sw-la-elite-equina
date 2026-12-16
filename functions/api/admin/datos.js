// Todo el catálogo, incluidos los elementos ocultos, para el panel.
import { json, loadCatalog } from '../../../shared/server.js';

export async function onRequestGet({ env }) {
  return json(await loadCatalog(env.DB, { all: true }));
}
