// Todas las rutas /api/admin/* exigen una sesión válida, excepto el inicio de sesión.
import { json, verifyToken } from '../../../shared/server.js';

export async function onRequest(context) {
  const { request, env, next, data } = context;
  if (!env.DB) return json({ error: 'Base de datos no configurada.' }, 503);
  if (new URL(request.url).pathname.endsWith('/admin/login')) return next();
  const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const user = await verifyToken(env, token);
  if (!user) return json({ error: 'Tu sesión terminó. Vuelve a iniciar sesión.' }, 401);
  data.user = user;
  return next();
}
