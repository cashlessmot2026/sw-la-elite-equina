// Muestra el comprobante de un pedido a quien tenga el enlace enviado por WhatsApp.
export async function onRequestGet({ params, request, env }) {
  if (!env.DB) return new Response('Base de datos no configurada', { status: 503 });
  const key = new URL(request.url).searchParams.get('k') || '';
  const row = await env.DB.prepare('SELECT comprobante, comprobante_tipo, comprobante_clave FROM pedidos WHERE ticket = ?')
    .bind(String(params.ticket)).first();
  if (!row || !key || row.comprobante_clave !== key) return new Response('Comprobante no encontrado', { status: 404 });

  const base64 = row.comprobante.slice(row.comprobante.indexOf(',') + 1);
  const bytes = Uint8Array.from(atob(base64), (ch) => ch.charCodeAt(0));
  return new Response(bytes, {
    headers: {
      'Content-Type': row.comprobante_tipo || 'application/octet-stream',
      'Content-Disposition': `inline; filename="comprobante-${params.ticket}"`,
      'Cache-Control': 'private, max-age=3600',
      'X-Robots-Tag': 'noindex',
    },
  });
}
