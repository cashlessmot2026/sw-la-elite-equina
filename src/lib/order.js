import { money } from '../data.js';

const CART_KEY = 'swee-cart-v2';
const CHECKOUT_KEY = 'swee-checkout-v2';
const MY_ORDERS_KEY = 'swee-my-orders';

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

export const loadCart = () => read(CART_KEY, []);
export const saveCart = (cart) => write(CART_KEY, cart);
export const loadCheckout = () => read(CHECKOUT_KEY, null);
export const saveCheckout = (checkout) => {
  if (write(CHECKOUT_KEY, checkout)) return;
  // Si el comprobante no cabe en el almacenamiento, se guarda el resto del pedido.
  if (checkout) write(CHECKOUT_KEY, { ...checkout, receipt: null });
};

/* Pedidos que este dispositivo ya envió, para consultarlos sin escribir el ticket. */
export const loadMyOrders = () => read(MY_ORDERS_KEY, []);
export const rememberOrder = (ticket, phone) => {
  const list = loadMyOrders().filter((o) => o.ticket !== ticket);
  write(MY_ORDERS_KEY, [{ ticket, phone, fecha: new Date().toISOString() }, ...list].slice(0, 10));
};

export function newTicket() {
  const d = new Date();
  const date = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  return `SWE-${date}-${code}`;
}

export function totals(lines, national, shippingPrice) {
  const units = lines.reduce((t, i) => t + i.cantidad, 0);
  const subtotal = lines.reduce((t, i) => t + i.precio * i.cantidad, 0);
  const shipping = national ? Number(shippingPrice) || 0 : 0;
  return { units, subtotal, shipping, total: subtotal + shipping };
}

/* Reduce la foto para que viaje rápido y quepa en la base de datos. */
export function compressImage(file, { maxSide = 1400, quality = 0.75, type = 'image/jpeg' } = {}) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL(type, quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen')); };
    img.src = url;
  });
}

export const fileToDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
  reader.readAsDataURL(file);
});

export async function dataUrlToFile(dataUrl, name) {
  const blob = await (await fetch(dataUrl)).blob();
  return new File([blob], name, { type: blob.type });
}

export function buildMessage(order, links, config) {
  const { ticket, items, national, customer: c, createdAt } = order;
  const t = totals(items, national, config.envio_nacional);
  const date = new Date(createdAt).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
  const lines = items.map((i) => `• ${i.nombre}${i.detalle ? ` (${i.detalle})` : ''} x${i.cantidad} = ${money(i.precio * i.cantidad)}`);
  return [
    `*NUEVO PEDIDO · ${String(config.tienda_nombre || 'SW La Élite Equina').toUpperCase()}*`,
    `Ticket: *${ticket}*`,
    `Fecha: ${date}`,
    '',
    '*Productos*',
    ...lines,
    '',
    `Subtotal: ${money(t.subtotal)}`,
    national ? `Envío nacional: ${money(t.shipping)}` : 'Entrega local: sin recargo',
    `*TOTAL PAGADO: ${money(t.total)}*`,
    '',
    '*Datos para el envío*',
    `Nombre: ${c.name}`,
    `Cédula: ${c.doc}`,
    `Celular: ${c.phone}`,
    c.email ? `Correo: ${c.email}` : null,
    `Departamento: ${c.department}`,
    `Ciudad / municipio: ${c.city}`,
    `Dirección: ${c.address}`,
    c.neighborhood ? `Barrio: ${c.neighborhood}` : null,
    c.notes ? `Indicaciones: ${c.notes}` : null,
    '',
    `*Pago:* ${order.method === 'breb' ? `Bre-B (llave @${config.pago_llave})` : 'QR Nequi'}`,
    links.receiptUrl ? `Comprobante: ${links.receiptUrl}` : 'Comprobante: lo adjunto en este chat.',
    links.trackUrl ? `Seguimiento: ${links.trackUrl}` : null,
  ].filter((l) => l !== null).join('\n');
}

export const whatsappUrl = (phone, text) => `https://wa.me/${String(phone).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
