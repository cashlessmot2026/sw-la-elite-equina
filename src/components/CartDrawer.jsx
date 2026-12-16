import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { money, NATIONAL_SHIPPING } from '../data.js';

export default function CartDrawer({ cart, onClose, onQty, onRemove, onCheckout }) {
  const units = cart.reduce((t, i) => t + i.qty, 0);
  const subtotal = cart.reduce((t, i) => t + i.price * i.qty, 0);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <header className="drawer-head">
          <h2 id="cart-title">Tu carrito <span>{units} {units === 1 ? 'gorra' : 'gorras'}</span></h2>
          <button type="button" className="btn-chrome btn-icon" onClick={onClose} aria-label="Cerrar carrito"><X size={20} /></button>
        </header>

        {cart.length === 0 ? (
          <div className="drawer-empty">
            <ShoppingBag size={42} />
            <p>Tu carrito está vacío. Elige una gorra de la colección para empezar.</p>
            <button type="button" className="btn-gold" onClick={onClose}>Ver la colección</button>
          </div>
        ) : <>
          <ul className="cart-list">
            {cart.map((item) => (
              <li key={item.id} className="cart-row">
                <div className="cart-thumb lux-stage"><img src={item.image} alt="" /></div>
                <div className="cart-row-info">
                  <strong>{item.name}</strong>
                  <span>{item.color}</span>
                  <div className="qty">
                    <button type="button" className="btn-chrome btn-icon btn-sm" onClick={() => onQty(item.id, -1)} aria-label={`Quitar una ${item.name}`}><Minus size={16} /></button>
                    <output aria-live="polite">{item.qty}</output>
                    <button type="button" className="btn-chrome btn-icon btn-sm" onClick={() => onQty(item.id, 1)} aria-label={`Agregar otra ${item.name}`}><Plus size={16} /></button>
                  </div>
                </div>
                <div className="cart-row-end">
                  <b>{money(item.price * item.qty)}</b>
                  <button type="button" className="link-btn" onClick={() => onRemove(item.id)} aria-label={`Eliminar ${item.name}`}><Trash2 size={16} /> Quitar</button>
                </div>
              </li>
            ))}
          </ul>
          <footer className="drawer-foot">
            <div className="sum-row"><span>Subtotal</span><b>{money(subtotal)}</b></div>
            <p className="hint">Envío nacional: {money(NATIONAL_SHIPPING)}. Lo eliges en el siguiente paso.</p>
            <button type="button" className="btn-gold btn-block" onClick={onCheckout}>Hacer pedido</button>
          </footer>
        </>}
      </aside>
    </div>
  );
}
