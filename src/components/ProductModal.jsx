import { useEffect, useState } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import Gallery from './Gallery.jsx';
import { Fabric, HeadSize, Relief3D, Unisex, Visor } from './Icons.jsx';
import { lines, money } from '../data.js';

export function Benefits({ product, compact = false }) {
  const relief = lines[product.line].note;
  const items = [
    { icon: Relief3D, title: relief },
    { icon: Fabric, title: product.fabric },
    { icon: Visor, title: 'Visera curva' },
    { icon: Unisex, title: 'Unisex' },
  ];
  return (
    <ul className={`benefit-grid ${compact ? 'benefit-grid--compact' : ''}`}>
      {items.map(({ icon: Icon, title }) => <li key={title}><Icon className="benefit-icon" aria-hidden="true" /><span>{title}</span></li>)}
    </ul>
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

export default function ProductModal({ product, onClose, onAdd }) {
  const [tab, setTab] = useState('detalles');
  const front = product.images[product.views.front];
  const back = product.images[product.views.back];
  const relief = lines[product.line].note;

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
          {tab === 'detalles' && <Gallery images={product.images} name={product.name} large />}
          {tab === 'talla' && (
            <NotePhoto src={back} alt={`${product.name}, ajuste trasero`}>
              <span className="note-pill note-pill--top">Talla única<b>ajustable</b></span>
              <span className="note-pill note-pill--gold note-pill--bottom"><HeadSize className="note-pill-icon" aria-hidden="true" />Circunferencia:<b>60 cm</b></span>
            </NotePhoto>
          )}
          {tab === 'relieve' && (
            <NotePhoto src={front} alt={`${product.name}, detalle del ${product.line === 'bordado' ? 'bordado' : 'parche'}`} zoom={1.55} origin="50% 42%">
              <span className="note-pill note-pill--top">{relief.replace(' en relieve', '')}<b>en relieve</b></span>
              <span className="note-lens" aria-hidden="true"><img src={front} alt="" /></span>
            </NotePhoto>
          )}
          {tab === 'beneficios' && (
            <NotePhoto src={front} alt={product.name}>
              <span className="note-pill note-pill--gold note-pill--top">Beneficios</span>
            </NotePhoto>
          )}
        </div>

        <div className="modal-info">
          <p className="modal-line">{lines[product.line].label}</p>
          <h2 id="modal-title">{product.name}</h2>
          <p className="modal-price">{money(product.price)}</p>

          <div className="tabs" role="tablist" aria-label="Información de la gorra">
            {TABS.map((t) => (
              <button type="button" role="tab" key={t.id} aria-selected={tab === t.id} className={tab === t.id ? 'tab active' : 'tab'} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>

          <div className="tab-panel" role="tabpanel">
            {tab === 'detalles' && <>
              <p>{product.description}</p>
              <dl className="spec-list">
                <div><dt>Color</dt><dd><i className="swatch" style={{ background: `linear-gradient(135deg, ${product.swatch[0]} 50%, ${product.swatch[1]} 50%)` }} />{product.color}</dd></div>
                <div><dt>Material</dt><dd>{product.fabric}</dd></div>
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
              <p><strong>{relief}.</strong> {product.line === 'bordado'
                ? 'El caballo se borda sobre una base de espuma, por eso sobresale de la tela y se siente al tacto. El contorno se remata con hilo para que no pierda la forma.'
                : 'El parche frontal tiene el caballo grabado en relieve y va cosido a la tela, con bordes firmes que no se deshilachan.'}</p>
              <p className="hint">La foto se amplía sobre el {product.line === 'bordado' ? 'bordado' : 'parche'} de esta misma gorra, color {product.color.toLowerCase()}.</p>
            </>}
            {tab === 'beneficios' && <Benefits product={product} />}
          </div>

          <button type="button" className="btn-gold btn-block" onClick={() => { onAdd(product); onClose(); }}>
            <ShoppingBag size={20} /> Agregar al carrito
          </button>
        </div>
      </div>
    </div>
  );
}
