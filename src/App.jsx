import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Download, PackageSearch, Plus, Search, ShoppingBag } from 'lucide-react';
import Gallery from './components/Gallery.jsx';
import ProductModal, { Benefits, Price } from './components/ProductModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Checkout from './components/Checkout.jsx';
import Banners from './components/Banners.jsx';
import Tracker from './components/Tracker.jsx';
import { HeadSize, Horseshoe, Relief3D } from './components/Icons.jsx';
import { money, phoneLabel } from './data.js';
import { HERO_CREDIT } from '../shared/defaults.js';
import { productPrice } from '../shared/pricing.js';
import { categoryOf, useCatalog } from './lib/catalog.js';
import { loadCart, loadCheckout, newTicket, saveCart, saveCheckout, totals } from './lib/order.js';

function Monogram({ small = false }) {
  return (
    <span className={`monogram ${small ? 'monogram--small' : ''}`} aria-hidden="true">
      <span className="chrome-text">SW</span>
    </span>
  );
}

const swatchBg = (s) => {
  const [a, b] = s?.length === 2 ? s : ['#111', '#d9b45a'];
  return `linear-gradient(135deg, ${a} 50%, ${b} 50%)`;
};

export default function App() {
  const catalog = useCatalog();
  const { config, productos, combos, categorias, promociones, banners } = catalog;
  const [cart, setCart] = useState(loadCart);
  const [order, setOrder] = useState(loadCheckout);
  const [checkoutOpen, setCheckoutOpen] = useState(() => !!loadCheckout());
  const [cartOpen, setCartOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [tracker, setTracker] = useState(() => {
    const t = new URLSearchParams(window.location.search).get('pedido');
    return t ? { ticket: t.toUpperCase(), phone: '' } : null;
  });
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
    document.body.style.overflow = cartOpen || checkoutOpen || selected || tracker ? 'hidden' : '';
  }, [cartOpen, checkoutOpen, selected, tracker]);

  useEffect(() => { document.title = `SW ${config.tienda_nombre} | Gorras`; }, [config.tienda_nombre]);

  const notify = (text) => {
    setToast(text);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(''), 2600);
  };

  const priceOf = useCallback((p) => productPrice(p, promociones), [promociones]);

  /* Carrito con nombres, fotos y precios vigentes del catálogo. */
  const cartLines = useMemo(() => cart.map((it) => {
    if (it.tipo === 'combo') {
      const c = combos.find((x) => x.id === it.id);
      return c && {
        key: it.key, tipo: 'combo', id: c.id, nombre: c.nombre, detalle: 'Combo', cantidad: it.cantidad,
        imagen: c.imagenes?.[0] || '/icon-512.png', precio: c.precio, original: c.precio_antes || c.precio,
      };
    }
    const p = productos.find((x) => x.id === it.id);
    if (!p) return null;
    const info = priceOf(p);
    return {
      key: it.key, tipo: 'producto', id: p.id, nombre: p.nombre, detalle: p.color, cantidad: it.cantidad,
      imagen: p.imagenes?.[0] || '/icon-512.png', precio: info.precio, original: info.original,
    };
  }).filter(Boolean), [cart, combos, productos, priceOf]);

  const units = cartLines.reduce((t, i) => t + i.cantidad, 0);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return productos.filter((p) => (filter === 'todas' || p.categoria === filter)
      && (!q || `${p.nombre} ${p.color} ${p.material}`.toLowerCase().includes(q)));
  }, [productos, filter, query]);

  const usedCategories = categorias.filter((c) => productos.some((p) => p.categoria === c.id));

  const addToCart = (tipo, item) => {
    const key = `${tipo}:${item.id}`;
    setCart((current) => (current.some((i) => i.key === key)
      ? current.map((i) => (i.key === key ? { ...i, cantidad: i.cantidad + 1 } : i))
      : [...current, { key, tipo, id: item.id, cantidad: 1 }]));
    notify(`${item.nombre} quedó en tu carrito`);
  };

  const changeQty = (key, delta) => setCart((c) => c.map((i) => (i.key === key ? { ...i, cantidad: i.cantidad + delta } : i)).filter((i) => i.cantidad > 0));
  const removeItem = (key) => setCart((c) => c.filter((i) => i.key !== key));

  const startCheckout = () => {
    if (!cartLines.length) return;
    setCartOpen(false);
    const items = cartLines.map(({ tipo, id, nombre, detalle, cantidad, precio, imagen }) => ({ tipo, id, nombre, detalle, cantidad, precio, imagen }));
    setOrder((prev) => {
      // Si ya hay un pedido en curso se conserva; si cambió el carrito se actualizan los productos.
      if (prev && prev.step !== 'enviado') return { ...prev, items };
      return {
        ticket: newTicket(), createdAt: new Date().toISOString(), step: 'envio',
        items, national: null, customer: null, method: 'nequi', receipt: null, receiptUrl: null, trackUrl: null,
      };
    });
    setCheckoutOpen(true);
  };

  const updateOrder = useCallback((patch) => setOrder((prev) => (prev ? { ...prev, ...patch } : prev)), []);
  const cancelOrder = () => { setOrder(null); setCheckoutOpen(false); notify('Pedido cancelado. Tus productos siguen en el carrito'); };
  const finishOrder = () => { setOrder(null); setCart([]); setCheckoutOpen(false); notify('¡Gracias por tu compra!'); };

  const install = async () => {
    if (!installEvent) { notify('En el menú del navegador elige “Agregar a pantalla de inicio”'); return; }
    installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  };

  const followLink = (link = '') => {
    const l = String(link).trim();
    if (l.startsWith('producto:')) {
      const p = productos.find((x) => x.id === l.slice(9));
      if (p) setSelected(p);
    } else if (/^https?:\/\//.test(l)) {
      window.open(l, '_blank', 'noopener,noreferrer');
    } else {
      document.getElementById(l.replace(/^#/, '') || 'coleccion')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const pending = order && order.step !== 'enviado' && !checkoutOpen;
  const pendingTotal = order ? totals(order.items, order.national, config.envio_nacional).total : 0;
  const shipping = Number(config.envio_nacional) || 0;

  return (
    <div className="shell">
      <a className="skip" href="#coleccion">Ir a la colección</a>

      {config.anuncio && <div className="announce" role="note">{config.anuncio}</div>}

      <header className="topbar">
        <a href="#inicio" className="brand" aria-label={`SW ${config.tienda_nombre}, inicio`}>
          <Monogram />
          <span className="brand-name">{config.tienda_nombre}</span>
        </a>
        <nav className="nav" aria-label="Secciones">
          <a href="#coleccion">Colección</a>
          {combos.length > 0 && <a href="#combos">Combos</a>}
          <a href="#detalles">Detalles</a>
        </nav>
        <div className="topbar-actions">
          <button type="button" className="btn-chrome btn-track" onClick={() => setTracker({ ticket: '', phone: '' })}><PackageSearch size={18} /><span>Mi pedido</span></button>
          <button type="button" className="btn-chrome btn-install" onClick={install} aria-label="Instalar app"><Download size={18} /><span>Instalar</span></button>
          <button type="button" className="btn-gold btn-cart" onClick={() => setCartOpen(true)} aria-label={`Abrir carrito, ${units} productos`}>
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
        <Banners banners={banners} onLink={followLink} />

        <section className="hero" id="inicio">
          <figure className="hero-arch">
            <img src={config.hero_imagen} alt="Caballo de paso fino" fetchpriority="high" />
          </figure>
          <div className="hero-copy">
            <Monogram />
            <h1><span className="chrome-text">{config.hero_titulo}</span></h1>
            <p className="hero-sub">{config.hero_texto}</p>
            {productos.length > 0 && <p className="hero-price">Desde <b>{money(Math.min(...productos.map((p) => priceOf(p).precio)))}</b></p>}
            <div className="hero-actions">
              <a className="btn-gold btn-lg" href="#coleccion">{config.hero_boton}</a>
              <a className="btn-chrome btn-lg" href="#detalles">Ver detalles</a>
            </div>
          </div>
          <ul className="hero-facts" aria-label="Lo que incluye cada gorra">
            <li><HeadSize aria-hidden="true" />Talla única, 60 cm</li>
            <li><Relief3D aria-hidden="true" />Relieve en 3D</li>
            {shipping > 0 && <li><Horseshoe aria-hidden="true" />Envío nacional {money(shipping)}</li>}
          </ul>
        </section>

        <section className="collection" id="coleccion" aria-labelledby="coleccion-title">
          <div className="section-head">
            <h2 id="coleccion-title">{config.coleccion_titulo}</h2>
            <p>{config.coleccion_texto}</p>
          </div>
          <div className="toolbar">
            <div className="tabs tabs--filters" role="tablist" aria-label="Filtrar por categoría">
              {[{ id: 'todas', nombre: 'Todas' }, ...usedCategories].map((f) => (
                <button type="button" role="tab" key={f.id} aria-selected={filter === f.id} className={filter === f.id ? 'tab active' : 'tab'} onClick={() => setFilter(f.id)}>
                  {f.nombre}
                </button>
              ))}
            </div>
            <label className="search">
              <Search size={20} aria-hidden="true" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Busca por color: negra, café, arena…" aria-label="Buscar gorra" />
            </label>
          </div>

          <div className="grid">
            {visible.map((p) => {
              const cat = categoryOf(catalog, p.categoria);
              const info = priceOf(p);
              return (
                <article className="card" key={p.id}>
                  <div className="card-media">
                    <Gallery images={p.imagenes?.length ? p.imagenes : ['/icon-512.png']} name={p.nombre} onOpen={() => setSelected(p)} />
                    {info.promo?.etiqueta && <span className="promo-badge">{info.promo.etiqueta}</span>}
                  </div>
                  <div className="card-body">
                    <p className="card-line">{cat.nombre}</p>
                    <h3><button type="button" className="card-title" onClick={() => setSelected(p)}>{p.nombre}</button></h3>
                    <p className="card-color"><i className="swatch" style={{ background: swatchBg(p.swatch) }} />{p.color}</p>
                    <Benefits note={cat.nota} material={p.material} compact />
                    <div className="card-foot">
                      <Price info={info} />
                      <button type="button" className="btn-chrome btn-sm" onClick={() => setSelected(p)}>Ver detalles</button>
                      <button type="button" className="btn-gold btn-icon" onClick={() => addToCart('producto', p)} aria-label={`Agregar ${p.nombre} al carrito`}><Plus size={22} /></button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {visible.length === 0 && (
            <div className="empty">
              <p>{query ? `Ninguna gorra coincide con “${query}”. Prueba con un color como negra, café o arena.` : 'No hay gorras en esta categoría por ahora.'}</p>
              <button type="button" className="btn-chrome" onClick={() => { setQuery(''); setFilter('todas'); }}>Ver todas las gorras</button>
            </div>
          )}
        </section>

        {combos.length > 0 && (
          <section className="combos" id="combos" aria-labelledby="combos-title">
            <div className="section-head">
              <h2 id="combos-title">{config.combos_titulo}</h2>
              <p>{config.combos_texto}</p>
            </div>
            <div className="grid grid--combos">
              {combos.map((c) => {
                const included = (c.incluye || []).map((inc) => ({ ...inc, p: productos.find((x) => x.id === inc.id) })).filter((x) => x.p);
                const images = c.imagenes?.length ? c.imagenes : included.map((x) => x.p.imagenes?.[0]).filter(Boolean);
                const before = c.precio_antes || included.reduce((t, x) => t + priceOf(x.p).original * (x.cantidad || 1), 0);
                return (
                  <article className="card card--combo" key={c.id}>
                    <div className="card-media">
                      <Gallery images={images.length ? images : ['/icon-512.png']} name={c.nombre} />
                      {before > c.precio && <span className="promo-badge">Ahorras {money(before - c.precio)}</span>}
                    </div>
                    <div className="card-body">
                      <p className="card-line">Combo</p>
                      <h3>{c.nombre}</h3>
                      {c.descripcion && <p className="card-desc">{c.descripcion}</p>}
                      {included.length > 0 && (
                        <ul className="combo-list">
                          {included.map((x) => <li key={x.id}><Check size={16} /> {x.cantidad || 1} × {x.p.nombre}</li>)}
                        </ul>
                      )}
                      <div className="card-foot">
                        <Price info={{ precio: c.precio, original: Math.max(before, c.precio) }} />
                        <button type="button" className="btn-gold" onClick={() => addToCart('combo', c)}><Plus size={20} /> Agregar</button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <section className="details" id="detalles" aria-labelledby="detalles-title">
          <div className="section-head">
            <h2 id="detalles-title">{config.detalles_titulo}</h2>
            <p>{config.detalles_texto}</p>
          </div>
          <div className="detail-cards">
            <article className="detail">
              <div className="detail-photo lux-stage"><img src={config.detalle1_imagen} alt="" loading="lazy" /></div>
              <h3>{config.detalle1_titulo}</h3>
              <p>{config.detalle1_texto}</p>
            </article>
            <article className="detail">
              <div className="detail-photo lux-stage"><img src={config.detalle2_imagen} alt="" loading="lazy" style={{ transform: 'scale(1.5)', transformOrigin: '50% 42%' }} /></div>
              <h3>{config.detalle2_titulo}</h3>
              <p>{config.detalle2_texto}</p>
            </article>
            <article className="detail">
              <div className="detail-photo lux-stage"><img src={config.detalle3_imagen} alt="" loading="lazy" /></div>
              <h3>{config.detalle3_titulo}</h3>
              <Benefits note={categorias[0]?.nota} material="Tela dril resistente" />
            </article>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="brand"><Monogram small /><span className="brand-name">{config.tienda_nombre}</span></div>
        <p>{config.pie_texto} WhatsApp {phoneLabel(config.whatsapp)}.</p>
        <button type="button" className="link-btn" onClick={() => setTracker({ ticket: '', phone: '' })}>Rastrear mi pedido</button>
        {config.hero_imagen === HERO_CREDIT.src && (
          <p className="credits">Foto del caballo: <a href={HERO_CREDIT.url} target="_blank" rel="noopener noreferrer">{HERO_CREDIT.author}</a>, {HERO_CREDIT.license}, vía Wikimedia Commons.</p>
        )}
        <p className="credits">© {new Date().getFullYear()} SW {config.tienda_nombre}</p>
      </footer>

      {toast && <div className="toast" role="status"><Check size={18} />{toast}</div>}

      {selected && (
        <ProductModal product={selected} category={categoryOf(catalog, selected.categoria)} priceInfo={priceOf(selected)}
          onClose={() => setSelected(null)} onAdd={addToCart} />
      )}
      {cartOpen && <CartDrawer lines={cartLines} shippingPrice={shipping} onClose={() => setCartOpen(false)} onQty={changeQty} onRemove={removeItem} onCheckout={startCheckout} />}
      {checkoutOpen && order && (
        <Checkout order={order} config={config} update={updateOrder} onMinimize={() => setCheckoutOpen(false)} onCancel={cancelOrder} onDone={finishOrder}
          onTrack={(ticket, phone) => { finishOrder(); setTracker({ ticket, phone }); }} />
      )}
      {tracker && <Tracker initialTicket={tracker.ticket} initialPhone={tracker.phone} onClose={() => {
        setTracker(null);
        if (window.location.search) window.history.replaceState(null, '', window.location.pathname);
      }} />}
    </div>
  );
}
