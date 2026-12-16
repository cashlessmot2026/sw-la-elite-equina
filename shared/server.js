// Utilidades del servidor (Cloudflare Pages Functions).
import { DEFAULT_CONFIG } from './defaults.js';
import { TABLES, parseRow } from './tables.js';

export const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
});

export const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);

const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const randomId = (n = 16) => b64url(crypto.getRandomValues(new Uint8Array(n)));

/* ---------- Catálogo ---------- */
export async function loadConfig(DB, { includePrivate = false } = {}) {
  const { results } = await DB.prepare('SELECT clave, valor FROM config').all();
  const config = { ...DEFAULT_CONFIG };
  for (const r of results) {
    if (!includePrivate && r.clave.startsWith('_')) continue;
    try { config[r.clave] = JSON.parse(r.valor); } catch { config[r.clave] = r.valor; }
  }
  return config;
}

export async function loadCatalog(DB, { all = false } = {}) {
  const read = async (table, order) => {
    const { results } = await DB.prepare(`SELECT * FROM ${table}${all ? '' : ' WHERE activo = 1'} ORDER BY ${order}`).all();
    return results.map((r) => parseRow(table, r));
  };
  const [categorias, productos, combos, promociones, banners, config] = await Promise.all([
    read('categorias', 'orden, nombre'), read('productos', 'orden, nombre'), read('combos', 'orden, nombre'),
    read('promociones', 'nombre'), read('banners', 'orden'), loadConfig(DB),
  ]);
  return { categorias, productos, combos, promociones, banners, config };
}

export const TABLE_NAMES = Object.keys(TABLES);

/* ---------- Contraseña y sesión ---------- */
const enc = new TextEncoder();

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
  return b64url(new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data))));
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function hashPassword(password, salt = randomId(16)) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-512', salt: enc.encode(salt), iterations: 100000 }, key, 512);
  return `${salt}:${b64url(new Uint8Array(bits))}`;
}

export async function checkCredentials(env, user, password) {
  const row = await env.DB.prepare("SELECT valor FROM config WHERE clave = '_admin'").first();
  if (row) {
    const saved = JSON.parse(row.valor);
    const [salt] = saved.hash.split(':');
    return safeEqual(user, saved.usuario) && safeEqual(await hashPassword(password, salt), saved.hash);
  }
  if (!env.ADMIN_USER || !env.ADMIN_PASSWORD) return false;
  return safeEqual(user, env.ADMIN_USER) && safeEqual(password, env.ADMIN_PASSWORD);
}

const SESSION_HOURS = 12;

export async function createToken(env, user) {
  const payload = `${user}.${Date.now() + SESSION_HOURS * 3600000}`;
  return `${b64url(enc.encode(payload))}.${await hmac(env.SESSION_SECRET, payload)}`;
}

export async function verifyToken(env, token) {
  if (!token || !env.SESSION_SECRET) return null;
  const [p, sig] = token.split('.');
  if (!p || !sig) return null;
  let payload;
  try { payload = atob(p.replace(/-/g, '+').replace(/_/g, '/')); } catch { return null; }
  if (!safeEqual(sig, await hmac(env.SESSION_SECRET, payload))) return null;
  const dot = payload.lastIndexOf('.');
  if (Number(payload.slice(dot + 1)) < Date.now()) return null;
  return payload.slice(0, dot);
}

/* ---------- Archivos (fotos y guías) ---------- */
export const MAX_FILE_CHARS = 1_500_000; // D1 admite filas de hasta 2 MB
const FILE_TYPES = /^data:(image\/jpeg|image\/png|image\/webp|application\/pdf);base64,/;

export async function saveFile(DB, dataUrl) {
  const match = FILE_TYPES.exec(String(dataUrl || ''));
  if (!match) throw new Error('Formato no permitido. Usa JPG, PNG, WEBP o PDF.');
  if (dataUrl.length > MAX_FILE_CHARS) throw new Error('El archivo pesa más de 1 MB.');
  const id = randomId(16);
  await DB.prepare('INSERT INTO archivos (id, tipo, datos, creado) VALUES (?, ?, ?, ?)')
    .bind(id, match[1], dataUrl.slice(match[0].length), new Date().toISOString()).run();
  return { id, url: `/api/archivo/${id}`, tipo: match[1] };
}
