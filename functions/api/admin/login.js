// Inicio de sesión del panel, con límite de intentos por dirección IP.
import { checkCredentials, clean, createToken, json } from '../../../shared/server.js';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;

export async function onRequestPost({ request, env }) {
  if (!env.SESSION_SECRET) return json({ error: 'El panel no está configurado en el servidor.' }, 503);
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const since = Date.now() - WINDOW_MS;
  await env.DB.prepare('DELETE FROM intentos_login WHERE ts < ?').bind(since).run();
  const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM intentos_login WHERE ip = ? AND ts >= ?').bind(ip, since).first();
  if (n >= MAX_FAILS) return json({ error: 'Demasiados intentos fallidos. Espera 15 minutos y vuelve a intentarlo.' }, 429);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Datos ilegibles.' }, 400); }
  const user = clean(body.usuario, 60);
  if (!(await checkCredentials(env, user, String(body.clave || '')))) {
    await env.DB.prepare('INSERT INTO intentos_login (ip, ts) VALUES (?, ?)').bind(ip, Date.now()).run();
    return json({ error: `Usuario o contraseña incorrectos. Te quedan ${MAX_FAILS - n - 1} intentos.` }, 401);
  }
  await env.DB.prepare('DELETE FROM intentos_login WHERE ip = ?').bind(ip).run();
  return json({ token: await createToken(env, user), usuario: user });
}
