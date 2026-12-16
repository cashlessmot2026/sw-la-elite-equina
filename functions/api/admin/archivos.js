// Sube una foto o una guía de envío (máximo 1 MB).
import { json, saveFile } from '../../../shared/server.js';

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Datos ilegibles.' }, 400); }
  try {
    return json({ ok: true, ...(await saveFile(env.DB, body.dataUrl)) });
  } catch (err) {
    return json({ error: err.message }, 400);
  }
}
