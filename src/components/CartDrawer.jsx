import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { money } from '../data.js';

/* lines: [{ key, nombre, detalle, imagen, precio, original, cantidad }] ya con precios vigentes */
export default function CartDrawer({ lines, shippingPrice, onClose, onQty, onRemove, onCheckout }) {
  const units = lines.reduce((t, i) => t + i.cantidad, 0);
  const subtotal = lines.reduce((t, i) => t + i.precio * i.cantidad, 0);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <header className="drawer-head">
          <h2 id="cart-title">Tu carrito <span>{units} {units === 1 ? 'producto' : 'productos'}</span></h2>
          <button type="button" className="btn-chrome btn-icon" onClick={onClose} aria-label="Cerrar carrito"><X size={20} /></button>
        </header>

        {lines.length === 0 ? (
          <div className="drawer-empty">
            <ShoppingBag size={42} />
            <p>Tu carrito está vacío. Elige una gorra de la colección para empezar.</p>
            <button type="button" className="btn-gold" onClick={onClose}>Ver la colección</button>
          </div>
        ) : <>
          <ul className="cart-list">
            {lines.map((item) => (
              <li key={item.key} className="cart-row">
                <div className="cart-thumb lux-stage"><img src={item.imagen} alt="" /></div>
                <div className="cart-row-info">
                  <strong>{item.nombre}</strong>
                  <span>{item.detalle}</span>
                  <div className="qty">
                    <button type="button" className="btn-chrome btn-icon btn-sm" onClick={() => onQty(item.key, -1)} aria-label={`Quitar una unidad de ${item.nombre}`}><Minus size={16} /></button>
                    <output aria-live="polite">{item.cantidad}</output>
                    <button type="button" className="btn-chrome btn-icon btn-sm" onClick={() => onQty(item.key, 1)} aria-label={`Agregar otra unidad de ${item.nombre}`}><Plus size={16} /></button>
                  </div>
                </div>
                <div className="cart-row-end">
                  <b>{money(item.precio * item.cantidad)}</b>
                  {item.original > item.precio && <del className="cart-old">{money(item.original * item.cantidad)}</del>}
                  <button type="button" className="link-btn" onClick={() => onRemove(item.key)} aria-label={`Eliminar ${item.nombre}`}><Trash2 size={16} /> Quitar</button>
                </div>
              </li>
            ))}
          </ul>
          <footer className="drawer-foot">
            <div className="sum-row"><span>Subtotal</span><b>{money(subtotal)}</b></div>
            {shippingPrice > 0 && <p className="hint">Envío nacional: {money(shippingPrice)}. Lo eliges en el siguiente paso.</p>}
            <button type="button" className="btn-gold btn-block" onClick={onCheckout}>Hacer pedido</button>
          </footer>
        </>}
      </aside>
    </div>
  );
}
