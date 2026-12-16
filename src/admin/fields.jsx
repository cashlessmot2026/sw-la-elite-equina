import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Trash2, Upload } from 'lucide-react';
import { api } from './api.js';
import { compressImage, fileToDataUrl } from '../lib/order.js';

/* Sube una foto (comprimida) o un PDF y devuelve { id, url }. */
export async function uploadFile(file, { png = false } = {}) {
  let dataUrl;
  if (file.type === 'application/pdf') {
    if (file.size > 1024 * 1024) throw new Error('El PDF pesa más de 1 MB.');
    dataUrl = await fileToDataUrl(file);
  } else if (file.type.startsWith('image/')) {
    dataUrl = png
      ? await compressImage(file, { maxSide: 1000, type: 'image/png' })
      : await compressImage(file, { maxSide: 1400, quality: 0.82, type: 'image/webp' });
  } else {
    throw new Error('Sube una foto (JPG, PNG, WEBP) o un PDF.');
  }
  return api('archivos', { method: 'POST', body: { dataUrl } });
}

export function Field({ label, hint, children, wide = false }) {
  return (
    <label className={`a-field ${wide ? 'a-field--wide' : ''}`}>
      <span className="a-label">{label}</span>
      {children}
      {hint && <small className="a-hint">{hint}</small>}
    </label>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="a-toggle">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="a-toggle-track" aria-hidden="true"><span /></span>
      {label}
    </label>
  );
}

export function ImageInput({ value, onChange, png = false }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = async (file) => {
    if (!file) return;
    setBusy(true); setError('');
    try { onChange((await uploadFile(file, { png })).url); } catch (e) { setError(e.message); }
    setBusy(false);
  };
  return (
    <div className="a-image">
      <div className="a-image-preview">{value ? <img src={value} alt="" /> : <span>Sin foto</span>}</div>
      <div className="a-image-actions">
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
        <button type="button" className="btn-chrome btn-sm" onClick={() => input.current?.click()} disabled={busy}><Upload size={16} /> {busy ? 'Subiendo…' : 'Subir foto'}</button>
        {value && <button type="button" className="link-btn" onClick={() => onChange('')}>Quitar</button>}
      </div>
      {error && <small className="a-error">{error}</small>}
    </div>
  );
}

/* Varias fotos de un producto o combo, con orden y marcas de frente/espalda. */
export function ImagesInput({ value = [], onChange, front, back, onViews }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const add = async (files) => {
    setBusy(true); setError('');
    const urls = [];
    for (const f of files) {
      try { urls.push((await uploadFile(f)).url); } catch (e) { setError(e.message); }
    }
    onChange([...value, ...urls]);
    setBusy(false);
  };
  const move = (i, d) => {
    const next = [...value];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const remove = (i) => {
    onChange(value.filter((_, k) => k !== i));
    if (onViews) onViews({ front: front === i ? 0 : front > i ? front - 1 : front, back: back === i ? 0 : back > i ? back - 1 : back });
  };
  return (
    <div className="a-images">
      <div className="a-images-grid">
        {value.map((src, i) => (
          <figure key={`${i}-${src}`} className="a-thumb">
            <img src={src} alt={`Foto ${i + 1}`} />
            <figcaption>
              <button type="button" onClick={() => move(i, -1)} aria-label="Mover a la izquierda" disabled={i === 0}><ArrowLeft size={14} /></button>
              <span>{i + 1}</span>
              <button type="button" onClick={() => move(i, 1)} aria-label="Mover a la derecha" disabled={i === value.length - 1}><ArrowRight size={14} /></button>
              <button type="button" onClick={() => remove(i)} aria-label="Quitar foto"><Trash2 size={14} /></button>
            </figcaption>
            {onViews && (
              <div className="a-thumb-views">
                <button type="button" className={front === i ? 'on' : ''} onClick={() => onViews({ front: i, back })}>Frente</button>
                <button type="button" className={back === i ? 'on' : ''} onClick={() => onViews({ front, back: i })}>Espalda</button>
              </div>
            )}
          </figure>
        ))}
        <button type="button" className="a-thumb a-thumb--add" onClick={() => input.current?.click()} disabled={busy}>
          <ImagePlus size={28} /><span>{busy ? 'Subiendo…' : 'Agregar fotos'}</span>
        </button>
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { add([...(e.target.files || [])]); e.target.value = ''; }} />
      {onViews && <small className="a-hint">La primera foto es la portada. “Frente” se usa en la nota de relieve y “Espalda” en la nota de talla.</small>}
      {error && <small className="a-error">{error}</small>}
    </div>
  );
}

export function IncludesInput({ value = [], onChange, products }) {
  const add = (id) => id && onChange([...value.filter((x) => x.id !== id), { id, cantidad: 1 }]);
  return (
    <div className="a-includes">
      {value.map((x) => {
        const p = products.find((pp) => pp.id === x.id);
        return (
          <div key={x.id} className="a-include-row">
            <span>{p ? p.nombre : `${x.id} (ya no existe)`}</span>
            <input type="number" min="1" max="20" value={x.cantidad} aria-label="Cantidad"
              onChange={(e) => onChange(value.map((y) => (y.id === x.id ? { ...y, cantidad: Math.max(1, Number(e.target.value) || 1) } : y)))} />
            <button type="button" className="link-btn danger" onClick={() => onChange(value.filter((y) => y.id !== x.id))}>Quitar</button>
          </div>
        );
      })}
      <select value="" onChange={(e) => add(e.target.value)} aria-label="Agregar producto al combo">
        <option value="">+ Agregar una gorra al combo</option>
        {products.filter((p) => !value.some((x) => x.id === p.id)).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
      </select>
    </div>
  );
}
