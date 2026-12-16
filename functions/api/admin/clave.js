// Cambia el usuario y la contraseña del panel (se guardan cifrados en la base de datos).
import { checkCredentials, clean, hashPassword, json } from '../../../shared/server.js';

export async function onRequestPost({ request, env, data }) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Datos ilegibles.' }, 400); }
  if (!(await checkCredentials(env, data.user, String(body.actual || '')))) return json({ error: 'La contraseña actual no es correcta.' }, 401);
  const usuario = clean(body.usuario, 60) || data.user;
  const nueva = String(body.nueva || '');
  if (nueva.length < 8) return json({ error: 'La nueva contraseña debe tener al menos 8 caracteres.' }, 400);
  const valor = JSON.stringify({ usuario, hash: await hashPassword(nueva) });
  await env.DB.prepare("INSERT INTO config (clave, valor) VALUES ('_admin', ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor").bind(valor).run();
  return json({ ok: true, usuario });
}
