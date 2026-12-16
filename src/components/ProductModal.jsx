import { useEffect, useState } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import Gallery from './Gallery.jsx';
import { Fabric, HeadSize, Relief3D, Unisex, Visor } from './Icons.jsx';
import { money } from '../data.js';

export function Benefits({ note, material, compact = false }) {
  const items = [
    { icon: Relief3D, title: note || 'Bordado en relieve' },
    { icon: Fabric, title: material || 'Tela resistente' },
    { icon: Visor, title: 'Visera curva' },
    { icon: Unisex, title: 'Unisex' },
  ];
  return (
    <ul className={`benefit-grid ${compact ? 'benefit-grid--compact' : ''}`}>
      {items.map(({ icon: Icon, title }) => <li key={title}><Icon className="benefit-icon" aria-hidden="true" /><span>{title}</span></li>)}
    </ul>
  );
}

export function Price({ info, large = false }) {
  return (
    <span className={`price-block ${large ? 'price-block--large' : ''}`}>
      <strong className="price">{money(info.precio)}</strong>
      {info.precio < info.original && <del>{money(info.original)}</del>}
    </span>
  );
}

function NotePhoto({ src, alt, zoom = 1, origin = '50% 48%', children }) {
  return (
    <figure className="note-photo lux-stage">
      <img src={src} alt={alt} style={{ transform: `scale(${zoom})`, transformOrigin: origin }} />
      {children}
    </figure>
  );
}

const TABS = [
  { id: 'detalles', label: 'Detalles' },
  { id: 'talla', label: 'Talla' },
  { id: 'relieve', label: 'Relieve' },
  { id: 'beneficios', label: 'Beneficios' },
];

export default function ProductModal({ product, category, priceInfo, onClose, onAdd }) {
  const [tab, setTab] = useState('detalles');
  const images = product.imagenes?.length ? product.imagenes : ['/icon-512.png'];
  const front = images[product.vista_frente] || images[0];
  const back = images[product.vista_espalda] || images[0];
  const relief = category.nota || 'Bordado en relieve';
  const swatch = product.swatch?.length === 2 ? product.swatch : ['#111', '#d9b45a'];

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay overlay--center" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button type="button" className="btn-chrome btn-icon modal-close" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>

        <div className="modal-media">
          {tab === 'detalles' && <Gallery images={images} name={product.nombre} large />}
          {tab === 'talla' && (
            <NotePhoto src={back} alt={`${product.nombre}, ajuste trasero`}>
              <span className="note-pill note-pill--top">Talla única<b>ajustable</b></span>
              <span className="note-pill note-pill--gold note-pill--bottom"><HeadSize className="note-pill-icon" aria-hidden="true" />Circunferencia:<b>60 cm</b></span>
            </NotePhoto>
          )}
          {tab === 'relieve' && (
            <NotePhoto src={front} alt={`${product.nombre}, detalle en relieve`} zoom={1.55} origin="50% 42%">
              <span className="note-pill note-pill--top">{relief.replace(/ en relieve$/i, '')}<b>en relieve</b></span>
              <span className="note-lens" aria-hidden="true"><img src={front} alt="" /></span>
            </NotePhoto>
          )}
          {tab === 'beneficios' && (
            <NotePhoto src={front} alt={product.nombre}>
              <span className="note-pill note-pill--gold note-pill--top">Beneficios</span>
            </NotePhoto>
          )}
          {priceInfo.promo?.etiqueta && <span className="promo-badge promo-badge--modal">{priceInfo.promo.etiqueta}</span>}
        </div>

        <div className="modal-info">
          <p className="modal-line">{category.nombre}</p>
          <h2 id="modal-title">{product.nombre}</h2>
          <Price info={priceInfo} large />

          <div className="tabs" role="tablist" aria-label="Información de la gorra">
            {TABS.map((t) => (
              <button type="button" role="tab" key={t.id} aria-selected={tab === t.id} className={tab === t.id ? 'tab active' : 'tab'} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>

          <div className="tab-panel" role="tabpanel">
            {tab === 'detalles' && <>
              <p>{product.descripcion}</p>
              <dl className="spec-list">
                <div><dt>Color</dt><dd><i className="swatch" style={{ background: `linear-gradient(135deg, ${swatch[0]} 50%, ${swatch[1]} 50%)` }} />{product.color}</dd></div>
                <div><dt>Material</dt><dd>{product.material}</dd></div>
                <div><dt>Talla</dt><dd>Única ajustable, 60 cm</dd></div>
                <div><dt>Detalle</dt><dd>{relief}</dd></div>
              </dl>
            </>}
            {tab === 'talla' && <>
              <p><strong>Talla única ajustable.</strong> Le queda a la mayoría de cabezas gracias al cierre trasero de broches.</p>
              <dl className="spec-list">
                <div><dt>Circunferencia</dt><dd>60 cm</dd></div>
                <div><dt>Ajuste</dt><dd>Correa trasera con broches</dd></div>
                <div><dt>Para</dt><dd>Hombre y mujer</dd></div>
              </dl>
              <p className="hint">Mide tu cabeza con un metro de costura, un dedo por encima de las cejas y las orejas.</p>
            </>}
            {tab === 'relieve' && <>
              <p><strong>{relief}.</strong> {category.detalle}</p>
              <p className="hint">La foto se amplía sobre esta misma gorra, color {String(product.color).toLowerCase()}.</p>
            </>}
            {tab === 'beneficios' && <Benefits note={relief} material={product.material} />}
          </div>

          <button type="button" className="btn-gold btn-block" onClick={() => { onAdd('producto', product); onClose(); }}>
            <ShoppingBag size={20} /> Agregar al carrito
          </button>
        </div>
      </div>
    </div>
  );
}
