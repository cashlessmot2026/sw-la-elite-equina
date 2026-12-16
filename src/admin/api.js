// Conexión del panel con el servidor. La sesión dura 12 horas y vive solo en esta pestaña.
const KEY = 'swee-admin-session';

export const session = {
  get: () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } },
  set: (s) => sessionStorage.setItem(KEY, JSON.stringify(s)),
  clear: () => sessionStorage.removeItem(KEY),
};

export class AuthError extends Error {}

export async function api(path, { method = 'GET', body } = {}) {
  const s = session.get();
  const res = await fetch(`/api/admin/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(s?.token ? { Authorization: `Bearer ${s.token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data = {};
  try { data = await res.json(); } catch { /* respuesta vacía */ }
  if (res.status === 401 && path !== 'login') { session.clear(); throw new AuthError(data.error || 'Tu sesión terminó.'); }
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

export const slug = (text) => `${String(text || 'item').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'item'}-${Math.random().toString(36).slice(2, 6)}`;
