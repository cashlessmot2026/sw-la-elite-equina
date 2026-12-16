// Precios con promociones: la misma lógica corre en la tienda y en el servidor.
const DAY = 86400000;

export function activePromos(promos = [], now = Date.now()) {
  return promos.filter((p) => p.activo
    && (!p.inicio || Date.parse(p.inicio) <= now)
    && (!p.fin || Date.parse(p.fin) + DAY > now));
}

const roundCop = (v) => Math.max(0, Math.round(v / 100) * 100);

export function productPrice(product, promos = []) {
  const original = Number(product.precio) || 0;
  let best = { precio: original, promo: null };
  for (const p of activePromos(promos)) {
    const applies = p.alcance === 'todo'
      || (p.alcance === 'categoria' && p.objetivo === product.categoria)
      || (p.alcance === 'producto' && p.objetivo === product.id);
    if (!applies) continue;
    const value = Number(p.valor) || 0;
    const precio = p.tipo === 'precio_fijo' ? Math.min(original, value) : roundCop(original * (1 - Math.min(100, value) / 100));
    if (precio < best.precio) best = { precio, promo: p };
  }
  return { precio: best.precio, original, promo: best.promo };
}

/* items: [{ tipo: 'producto' | 'combo', id, cantidad }] → líneas con precio confirmado */
export function priceItems(items, catalog) {
  const lines = [];
  for (const it of items || []) {
    const cantidad = Math.max(1, Math.min(50, parseInt(it.cantidad ?? it.qty, 10) || 1));
    if (it.tipo === 'combo') {
      const c = catalog.combos.find((x) => x.id === it.id && x.activo);
      if (c) lines.push({ tipo: 'combo', id: c.id, nombre: c.nombre, detalle: 'Combo', cantidad, precio: Number(c.precio) || 0 });
    } else {
      const p = catalog.productos.find((x) => x.id === it.id && x.activo);
      if (p) lines.push({ tipo: 'producto', id: p.id, nombre: p.nombre, detalle: p.color, cantidad, precio: productPrice(p, catalog.promociones).precio });
    }
  }
  return lines;
}

export function sumLines(lines, envio) {
  const subtotal = lines.reduce((t, l) => t + l.precio * l.cantidad, 0);
  return { subtotal, envio, total: subtotal + envio };
}
