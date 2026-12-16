import { money, NATIONAL_SHIPPING, STORE_PHONE } from '../data.js';

const CART_KEY = 'swee-cart-v1';
const CHECKOUT_KEY = 'swee-checkout-v1';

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

export function newTicket() {
  const d = new Date();
  const date = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  return `SWE-${date}-${code}`;
}

export function totals(items, national) {
  const units = items.reduce((t, i) => t + i.qty, 0);
  const subtotal = items.reduce((t, i) => t + i.price * i.qty, 0);
  const shipping = national ? NATIONAL_SHIPPING : 0;
  return { units, subtotal, shipping, total: subtotal + shipping };
}

/* Reduce la foto del comprobante para que viaje rápido y quepa en la base de datos. */
export function compressImage(file, maxSide = 1400, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', quality));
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

export function buildMessage(order, receiptUrl) {
  const { ticket, items, national, customer: c, createdAt } = order;
  const t = totals(items, national);
  const date = new Date(createdAt).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
  const lines = items.map((i) => `• ${i.name} (${i.color}) x${i.qty} = ${money(i.price * i.qty)}`);
  return [
    '*NUEVO PEDIDO · SW LA ÉLITE EQUINA*',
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
    `*Pago:* ${order.method === 'breb' ? 'Bre-B (llave @3136202519)' : 'QR Nequi'}`,
    receiptUrl ? `Comprobante: ${receiptUrl}` : 'Comprobante: lo adjunto en este chat.',
  ].filter((l) => l !== null).join('\n');
}

export const whatsappUrl = (text) => `https://wa.me/${STORE_PHONE}?text=${encodeURIComponent(text)}`;
