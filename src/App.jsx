import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Download, Plus, Search, ShoppingBag } from 'lucide-react';
import Gallery from './components/Gallery.jsx';
import ProductModal, { Benefits } from './components/ProductModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Checkout from './components/Checkout.jsx';
import { HeadSize, Horseshoe, Relief3D } from './components/Icons.jsx';
import { horses, lines, money, NATIONAL_SHIPPING, PRICE, products } from './data.js';
import { loadCart, loadCheckout, newTicket, saveCart, saveCheckout, totals } from './lib/order.js';

const FILTERS = [
  { id: 'todas', label: 'Todas' },
  { id: 'bordado', label: lines.bordado.label },
  { id: 'parche', label: lines.parche.label },
];

function Monogram({ small = false }) {
  return (
    <span className={`monogram ${small ? 'monogram--small' : ''}`} aria-hidden="true">
      <span className="chrome-text">SW</span>
    </span>
  );
}

export default function App() {
  const [cart, setCart] = useState(loadCart);
  const [order, setOrder] = useState(loadCheckout);
  const [checkoutOpen, setCheckoutOpen] = useState(() => !!loadCheckout());
  const [cartOpen, setCartOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('todas');
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState('');
  const [installEvent, setInstallEvent] = useState(null);

  useEffect(() => { saveCart(cart); }, [cart]);
  useEffect(() => { saveCheckout(order); }, [order]);

  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setInstallEvent(e); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  // Al volver desde la app del banco se muestra de nuevo el pedido pendiente.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && loadCheckout()) setCheckoutOpen(true);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  useEffect(() => {
    const locked = cartOpen || checkoutOpen || !!selected;
    document.body.style.overflow = locked ? 'hidden' : '';
  }, [cartOpen, checkoutOpen, selected]);

  const notify = (text) => {
    setToast(text);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(''), 2600);
  };

  const units = cart.reduce((t, i) => t + i.qty, 0);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => (filter === 'todas' || p.line === filter)
      && (!q || `${p.name} ${p.color} ${p.fabric}`.toLowerCase().includes(q)));
  }, [filter, query]);

  const addToCart = (product) => {
    setCart((current) => {
      const found = current.find((i) => i.id === product.id);
      if (found) return current.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      return [...current, { id: product.id, name: product.name, color: product.color, price: product.price, image: product.images[0], qty: 1 }];
    });
    notify(`${product.name} quedó en tu carrito`);
  };

  const changeQty = (id, delta) => setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0));
  const removeItem = (id) => setCart((c) => c.filter((i) => i.id !== id));

  const startCheckout = () => {
    if (!cart.length) return;
    setCartOpen(false);
    setOrder((prev) => {
      // Si ya hay un pedido en curso se conserva; si cambió el carrito se actualizan las gorras.
      if (prev && prev.step !== 'enviado') return { ...prev, items: cart.map((i) => ({ ...i })) };
      return {
        ticket: newTicket(), createdAt: new Date().toISOString(), step: 'envio',
        items: cart.map((i) => ({ ...i })), national: null, customer: null, method: 'nequi', receipt: null, receiptUrl: null,
      };
    });
    setCheckoutOpen(true);
  };

  const updateOrder = useCallback((patch) => setOrder((prev) => (prev ? { ...prev, ...patch } : prev)), []);

  const cancelOrder = () => { setOrder(null); setCheckoutOpen(false); notify('Pedido cancelado. Tus gorras siguen en el carrito'); };
  const finishOrder = () => { setOrder(null); setCart([]); setCheckoutOpen(false); notify('¡Gracias por tu compra!'); };

  const install = async () => {
    if (!installEvent) { notify('En el menú del navegador elige “Agregar a pantalla de inicio”'); return; }
    installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  };

  const pending = order && order.step !== 'enviado' && !checkoutOpen;
  const pendingTotal = order ? totals(order.items, order.national).total : 0;

  return (
    <div className="shell">
      <a className="skip" href="#coleccion">Ir a la colección</a>

      <header className="topbar">
        <a href="#inicio" className="brand" aria-label="SW La Élite Equina, inicio">
          <Monogram />
          <span className="brand-name">La Élite Equina</span>
        </a>
        <nav className="nav" aria-label="Secciones">
          <a href="#coleccion">Colección</a>
          <a href="#detalles">Detalles</a>
          <a href="#paso-fino">Paso fino</a>
        </nav>
        <div className="topbar-actions">
          <button type="button" className="btn-chrome btn-install" onClick={install}><Download size={18} /><span>Instalar app</span></button>
          <button type="button" className="btn-gold btn-cart" onClick={() => setCartOpen(true)} aria-label={`Abrir carrito, ${units} gorras`}>
            <ShoppingBag size={20} /><span className="cart-label">Carrito</span><b className="cart-count">{units}</b>
          </button>
        </div>
      </header>

      {pending && (
        <div className="pending-bar" role="status">
          <span>Tienes un pedido sin terminar: <b>{order.ticket}</b> por {money(pendingTotal)}</span>
          <button type="button" className="btn-gold btn-sm" onClick={() => setCheckoutOpen(true)}>Continuar mi pedido</button>
        </div>
      )}

      <main>
        <section className="hero" id="inicio">
          <figure className="hero-arch">
            <img src={horses[0].src} alt={horses[0].alt} fetchpriority="high" />
          </figure>
          <div className="hero-copy">
            <Monogram />
            <h1><span className="chrome-text">La Élite Equina</span></h1>
            <p className="hero-sub">Gorras con caballo bordado en relieve, hechas para quienes viven el paso fino colombiano.</p>
            <p className="hero-price">Cualquier modelo <b>{money(PRICE)}</b></p>
            <div className="hero-actions">
              <a className="btn-gold btn-lg" href="#coleccion">Elegir mi gorra</a>
              <a className="btn-chrome btn-lg" href="#detalles">Ver detalles</a>
            </div>
          </div>
          <ul className="hero-facts" aria-label="Lo que incluye cada gorra">
            <li><HeadSize aria-hidden="true" />Talla única, 60 cm</li>
            <li><Relief3D aria-hidden="true" />Relieve en 3D</li>
            <li><Horseshoe aria-hidden="true" />Envío nacional {money(NATIONAL_SHIPPING)}</li>
          </ul>
        </section>

        <section className="collection" id="coleccion" aria-labelledby="coleccion-title">
          <div className="section-head">
            <h2 id="coleccion-title">La colección</h2>
            <p>Diez modelos, un solo precio. Desliza cada tarjeta para ver todas las fotos de la gorra.</p>
          </div>
          <div className="toolbar">
            <div className="tabs tabs--filters" role="tablist" aria-label="Filtrar por estilo">
              {FILTERS.map((f) => (
                <button type="button" role="tab" key={f.id} aria-selected={filter === f.id} className={filter === f.id ? 'tab active' : 'tab'} onClick={() => setFilter(f.id)}>
                  {f.label}
                </button>
              ))}
            </div>
            <label className="search">
              <Search size={20} aria-hidden="true" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Busca por color: negra, café, arena…" aria-label="Buscar gorra" />
            </label>
          </div>

          <div className="grid">
            {visible.map((p) => (
              <article className="card" key={p.id}>
                <Gallery images={p.images} name={p.name} onOpen={() => setSelected(p)} />
                <div className="card-body">
                  <p className="card-line">{lines[p.line].label}</p>
                  <h3><button type="button" className="card-title" onClick={() => setSelected(p)}>{p.name}</button></h3>
                  <p className="card-color"><i className="swatch" style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1]} 50%)` }} />{p.color}</p>
                  <Benefits product={p} compact />
                  <div className="card-foot">
                    <strong className="price">{money(p.price)}</strong>
                    <button type="button" className="btn-chrome btn-sm" onClick={() => setSelected(p)}>Ver detalles</button>
                    <button type="button" className="btn-gold btn-icon" onClick={() => addToCart(p)} aria-label={`Agregar ${p.name} al carrito`}><Plus size={22} /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {visible.length === 0 && (
            <div className="empty">
              <p>Ninguna gorra coincide con “{query}”. Prueba con un color como negra, café o arena.</p>
              <button type="button" className="btn-chrome" onClick={() => { setQuery(''); setFilter('todas'); }}>Ver todas las gorras</button>
            </div>
          )}
        </section>

        <section className="details" id="detalles" aria-labelledby="detalles-title">
          <div className="section-head">
            <h2 id="detalles-title">Lo que te llevas en cada gorra</h2>
            <p>Las mismas notas valen para toda la colección. En el detalle de cada modelo las ves sobre la gorra de tu color.</p>
          </div>
          <div className="detail-cards">
            <article className="detail">
              <div className="detail-photo lux-stage"><img src="/images/gorras/aventurero-gamuza-4.webp" alt="Parte trasera de la gorra con correa ajustable de broches" loading="lazy" /></div>
              <h3>Talla única ajustable</h3>
              <p>Circunferencia de 60 cm con correa trasera de broches. Sirve para hombre y mujer.</p>
            </article>
            <article className="detail">
              <div className="detail-photo lux-stage"><img src="/images/gorras/aventurero-negra-1.webp" alt="Caballo bordado en 3D en el frente de la gorra" loading="lazy" style={{ transform: 'scale(1.5)', transformOrigin: '50% 42%' }} /></div>
              <h3>Bordado 3D en relieve</h3>
              <p>El caballo sobresale de la tela y se siente al tacto. En la línea de parche, el caballo va grabado en relieve.</p>
            </article>
            <article className="detail">
              <div className="detail-photo lux-stage"><img src="/images/gorras/firma-negra-1.webp" alt="Gorra negra con visera curva" loading="lazy" /></div>
              <h3>Beneficios</h3>
              <Benefits product={products[0]} />
            </article>
          </div>
        </section>

        <section className="pasofino" id="paso-fino" aria-labelledby="paso-title">
          <div className="pasofino-copy">
            <h2 id="paso-title">Del paso fino a tu estilo</h2>
            <p>El caballo criollo colombiano avanza con un paso de cuatro tiempos, parejo y elegante. Ese porte es el que llevamos bordado en el frente de cada gorra.</p>
          </div>
          <div className="horse-strip">
            {horses.slice(1).map((h) => (
              <figure key={h.src}>
                <img src={h.src} alt={h.alt} loading="lazy" />
                <figcaption>Foto: <a href={h.url} target="_blank" rel="noopener noreferrer">{h.author}</a>, {h.license}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="brand"><Monogram small /><span className="brand-name">La Élite Equina</span></div>
        <p>Pedidos y pagos por WhatsApp al 313 620 2519. Pagos con QR Nequi o Bre-B.</p>
        <p className="credits">Foto principal del caballo: <a href={horses[0].url} target="_blank" rel="noopener noreferrer">{horses[0].author}</a>, {horses[0].license}, vía Wikimedia Commons.</p>
        <p className="credits">© {new Date().getFullYear()} SW La Élite Equina</p>
      </footer>

      {toast && <div className="toast" role="status"><Check size={18} />{toast}</div>}

      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} onAdd={addToCart} />}
      {cartOpen && <CartDrawer cart={cart} onClose={() => setCartOpen(false)} onQty={changeQty} onRemove={removeItem} onCheckout={startCheckout} />}
      {checkoutOpen && order && (
        <Checkout order={order} update={updateOrder} onMinimize={() => setCheckoutOpen(false)} onCancel={cancelOrder} onDone={finishOrder} />
      )}
    </div>
  );
}
