// Sirve fotos subidas desde el panel y guías de envío.
export async function onRequestGet({ params, env }) {
  if (!env.DB) return new Response('Base de datos no configurada', { status: 503 });
  const row = await env.DB.prepare('SELECT tipo, datos FROM archivos WHERE id = ?').bind(String(params.id)).first();
  if (!row) return new Response('Archivo no encontrado', { status: 404 });
  const bytes = Uint8Array.from(atob(row.datos), (ch) => ch.charCodeAt(0));
  return new Response(bytes, {
    headers: { 'Content-Type': row.tipo, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Robots-Tag': 'noindex' },
  });
}
