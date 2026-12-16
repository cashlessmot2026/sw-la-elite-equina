import { useState } from 'react';
import { Copy, Eye, EyeOff, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { api, slug } from './api.js';
import { Field, ImageInput, ImagesInput, IncludesInput, Toggle } from './fields.jsx';
import { money } from '../data.js';
import { productPrice } from '../../shared/pricing.js';

const BLANK = {
  productos: { nombre: '', categoria: '', color: '', swatch: ['#111111', '#d9b45a'], material: 'Tela dril resistente', descripcion: '', precio: 45000, imagenes: [], vista_frente: 0, vista_espalda: 0, orden: 99, activo: true },
  combos: { nombre: '', descripcion: '', precio: 80000, precio_antes: null, imagenes: [], incluye: [], orden: 99, activo: true },
  promociones: { nombre: '', tipo: 'porcentaje', valor: 10, alcance: 'todo', objetivo: '', inicio: '', fin: '', etiqueta: '-10%', activo: true },
  categorias: { nombre: '', nota: 'Bordado 3D en relieve', detalle: '', orden: 99, activo: true },
  banners: { titulo: '', texto: '', imagen: '', boton: 'Ver colección', enlace: '#coleccion', orden: 99, activo: true },
};

export const SECTIONS = {
  productos: { title: 'Productos', single: 'producto', help: 'Gorras del catálogo. Las ocultas no se ven en la tienda.' },
  combos: { title: 'Combos', single: 'combo', help: 'Grupos de gorras con un precio especial.' },
  promociones: { title: 'Promociones', single: 'promoción', help: 'Descuentos automáticos por producto, por categoría o para toda la tienda.' },
  categorias: { title: 'Categorías', single: 'categoría', help: 'Agrupan los productos y aparecen como filtros en la tienda.' },
  banners: { title: 'Banners', single: 'banner', help: 'Franjas de promoción que se muestran arriba de la página de inicio.' },
};

function describe(section, item, data) {
  if (section === 'productos') {
    const info = productPrice(item, data.promociones);
    const cat = data.categorias.find((c) => c.id === item.categoria)?.nombre || 'Sin categoría';
    return <>{cat} · {item.color} · {info.precio < info.original ? <><del>{money(info.original)}</del> <b>{money(info.precio)}</b></> : <b>{money(item.precio)}</b>}</>;
  }
  if (section === 'combos') return <>{(item.incluye || []).reduce((t, x) => t + (x.cantidad || 1), 0)} gorras · <b>{money(item.precio)}</b></>;
  if (section === 'promociones') {
    const target = item.alcance === 'todo' ? 'Toda la tienda'
      : item.alcance === 'categoria' ? `Categoría: ${data.categorias.find((c) => c.id === item.objetivo)?.nombre || '—'}`
        : `Producto: ${data.productos.find((p) => p.id === item.objetivo)?.nombre || '—'}`;
    const value = item.tipo === 'porcentaje' ? `${item.valor}% de descuento` : `Precio fijo ${money(item.valor)}`;
    const dates = item.inicio || item.fin ? ` · ${item.inicio || '…'} a ${item.fin || '…'}` : '';
    return <>{value} · {target}{dates}</>;
  }
  if (section === 'categorias') return <>{data.productos.filter((p) => p.categoria === item.id).length} productos · {item.nota}</>;
  return <>{item.texto || 'Sin texto'}</>;
}

function thumbOf(section, item, data) {
  if (section === 'productos' || section === 'combos') {
    if (item.imagenes?.[0]) return item.imagenes[0];
    const first = (item.incluye || [])[0];
    return data.productos.find((p) => p.id === first?.id)?.imagenes?.[0];
  }
  if (section === 'banners') return item.imagen;
  return null;
}

function Editor({ section, item, data, onCancel, onSaved }) {
  const [form, setForm] = useState(item);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const isNew = !item.id;
  const nameKey = section === 'banners' ? 'titulo' : 'nombre';

  const save = async (e) => {
    e.preventDefault();
    if (section !== 'banners' && !String(form.nombre || '').trim()) { setError('Escribe un nombre.'); return; }
    if (section === 'productos' && !form.categoria) { setError('Elige una categoría.'); return; }
    if (section === 'promociones' && form.alcance !== 'todo' && !form.objetivo) { setError('Elige a qué se aplica la promoción.'); return; }
    if (section === 'combos' && !(form.incluye || []).length) { setError('Agrega al menos una gorra al combo.'); return; }
    setBusy(true); setError('');
    try {
      const body = { ...form, id: form.id || slug(form[nameKey] || section) };
      const { item: saved } = await api(section, { method: 'PUT', body });
      onSaved(saved, isNew);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const products = data.productos;
  return (
    <div className="a-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <form className="a-editor" onSubmit={save}>
        <header className="a-editor-head">
          <h2>{isNew ? `Nuevo ${SECTIONS[section].single}` : `Editar ${SECTIONS[section].single}`}</h2>
          <button type="button" className="btn-chrome btn-icon btn-sm" onClick={onCancel} aria-label="Cerrar"><X size={18} /></button>
        </header>
        <div className="a-editor-body">
          {section === 'productos' && <>
            <Field label="Nombre" wide><input value={form.nombre} onChange={(e) => set('nombre', e.target.value)} required /></Field>
            <Field label="Categoría">
              <select value={form.categoria} onChange={(e) => set('categoria', e.target.value)}>
                <option value="">Elige una</option>
                {data.categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </Field>
            <Field label="Precio (COP)"><input type="number" min="0" step="100" value={form.precio ?? ''} onChange={(e) => set('precio', e.target.value)} /></Field>
            <Field label="Color"><input value={form.color} onChange={(e) => set('color', e.target.value)} placeholder="Negro con visera blanca" /></Field>
            <Field label="Colores de la muestra" hint="Los dos tonos del círculo de color.">
              <span className="a-colors">
                <input type="color" value={form.swatch?.[0] || '#111111'} onChange={(e) => set('swatch', [e.target.value, form.swatch?.[1] || '#d9b45a'])} aria-label="Color principal" />
                <input type="color" value={form.swatch?.[1] || '#d9b45a'} onChange={(e) => set('swatch', [form.swatch?.[0] || '#111111', e.target.value])} aria-label="Color secundario" />
              </span>
            </Field>
            <Field label="Material"><input value={form.material} onChange={(e) => set('material', e.target.value)} /></Field>
            <Field label="Descripción" wide><textarea rows="3" value={form.descripcion} onChange={(e) => set('descripcion', e.target.value)} /></Field>
            <Field label="Fotos" wide>
              <ImagesInput value={form.imagenes} onChange={(v) => set('imagenes', v)} front={form.vista_frente || 0} back={form.vista_espalda || 0}
                onViews={({ front, back }) => setForm((f) => ({ ...f, vista_frente: front, vista_espalda: back }))} />
            </Field>
          </>}

          {section === 'combos' && <>
            <Field label="Nombre" wide><input value={form.nombre} onChange={(e) => set('nombre', e.target.value)} placeholder="Combo pareja" required /></Field>
            <Field label="Precio del combo (COP)"><input type="number" min="0" step="100" value={form.precio ?? ''} onChange={(e) => set('precio', e.target.value)} /></Field>
            <Field label="Precio antes (opcional)" hint="Si lo dejas vacío se calcula con la suma de las gorras.">
              <input type="number" min="0" step="100" value={form.precio_antes ?? ''} onChange={(e) => set('precio_antes', e.target.value === '' ? null : e.target.value)} />
            </Field>
            <Field label="Descripción" wide><textarea rows="2" value={form.descripcion} onChange={(e) => set('descripcion', e.target.value)} /></Field>
            <Field label="Gorras incluidas" wide><IncludesInput value={form.incluye} onChange={(v) => set('incluye', v)} products={products} /></Field>
            <Field label="Fotos del combo (opcional)" hint="Si no subes fotos se muestran las de las gorras incluidas." wide>
              <ImagesInput value={form.imagenes} onChange={(v) => set('imagenes', v)} />
            </Field>
          </>}

          {section === 'promociones' && <>
            <Field label="Nombre interno" wide><input value={form.nombre} onChange={(e) => set('nombre', e.target.value)} placeholder="Promo día del padre" required /></Field>
            <Field label="Tipo de descuento">
              <select value={form.tipo} onChange={(e) => set('tipo', e.target.value)}>
                <option value="porcentaje">Porcentaje (%)</option>
                <option value="precio_fijo">Precio fijo (COP)</option>
              </select>
            </Field>
            <Field label={form.tipo === 'porcentaje' ? 'Descuento (%)' : 'Nuevo precio (COP)'}>
              <input type="number" min="0" max={form.tipo === 'porcentaje' ? 100 : undefined} step={form.tipo === 'porcentaje' ? 1 : 100} value={form.valor ?? ''} onChange={(e) => set('valor', e.target.value)} />
            </Field>
            <Field label="Se aplica a">
              <select value={form.alcance} onChange={(e) => setForm((f) => ({ ...f, alcance: e.target.value, objetivo: '' }))}>
                <option value="todo">Toda la tienda</option>
                <option value="categoria">Una categoría</option>
                <option value="producto">Un producto</option>
              </select>
            </Field>
            {form.alcance !== 'todo' && (
              <Field label={form.alcance === 'categoria' ? 'Categoría' : 'Producto'}>
                <select value={form.objetivo} onChange={(e) => set('objetivo', e.target.value)}>
                  <option value="">Elige uno</option>
                  {(form.alcance === 'categoria' ? data.categorias : products).map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
                </select>
              </Field>
            )}
            <Field label="Etiqueta en la tarjeta" hint="Ej: -20%, Oferta, 2x1. Vacío para no mostrar."><input value={form.etiqueta} onChange={(e) => set('etiqueta', e.target.value)} /></Field>
            <Field label="Empieza (opcional)"><input type="date" value={form.inicio || ''} onChange={(e) => set('inicio', e.target.value)} /></Field>
            <Field label="Termina (opcional)" hint="La promoción se apaga sola después de este día."><input type="date" value={form.fin || ''} onChange={(e) => set('fin', e.target.value)} /></Field>
          </>}

          {section === 'categorias' && <>
            <Field label="Nombre" wide><input value={form.nombre} onChange={(e) => set('nombre', e.target.value)} placeholder="Bordado 3D" required /></Field>
            <Field label="Nota de relieve" hint="Se muestra en beneficios y en la pestaña Relieve."><input value={form.nota} onChange={(e) => set('nota', e.target.value)} /></Field>
            <Field label="Explicación del relieve" wide><textarea rows="3" value={form.detalle} onChange={(e) => set('detalle', e.target.value)} /></Field>
          </>}

          {section === 'banners' && <>
            <Field label="Título" wide><input value={form.titulo} onChange={(e) => set('titulo', e.target.value)} placeholder="2 gorras por $80.000" /></Field>
            <Field label="Texto" wide><textarea rows="2" value={form.texto} onChange={(e) => set('texto', e.target.value)} /></Field>
            <Field label="Texto del botón" hint="Vacío para no mostrar botón."><input value={form.boton} onChange={(e) => set('boton', e.target.value)} /></Field>
            <Field label="El botón lleva a">
              <select value={form.enlace} onChange={(e) => set('enlace', e.target.value)}>
                <option value="#coleccion">La colección</option>
                <option value="#combos">Los combos</option>
                <option value="#detalles">Los detalles</option>
                {products.map((p) => <option key={p.id} value={`producto:${p.id}`}>Gorra: {p.nombre}</option>)}
              </select>
            </Field>
            <Field label="Foto de fondo" hint="Horizontal, idealmente 1600 × 600 px." wide><ImageInput value={form.imagen} onChange={(v) => set('imagen', v)} /></Field>
          </>}

          <Field label="Orden" hint="Los números menores aparecen primero."><input type="number" value={form.orden ?? ''} onChange={(e) => set('orden', e.target.value)} /></Field>
          <Field label="Visible en la tienda"><Toggle checked={form.activo} onChange={(v) => set('activo', v)} label={form.activo ? 'Visible' : 'Oculto'} /></Field>
        </div>
        {error && <p className="a-error a-editor-error" role="alert">{error}</p>}
        <footer className="a-editor-foot">
          <button type="button" className="btn-chrome" onClick={onCancel}>Cancelar</button>
          <button type="submit" className="btn-gold" disabled={busy}><Save size={18} /> {busy ? 'Guardando…' : 'Guardar'}</button>
        </footer>
      </form>
    </div>
  );
}

export default function AdminCatalog({ section, data, setData, notify }) {
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const items = data[section];
  const meta = SECTIONS[section];

  const replace = (saved) => setData((d) => ({
    ...d, [section]: d[section].some((x) => x.id === saved.id) ? d[section].map((x) => (x.id === saved.id ? saved : x)) : [...d[section], saved],
  }));

  const toggle = async (item) => {
    try {
      const { item: saved } = await api(section, { method: 'PUT', body: { ...item, activo: !item.activo } });
      replace(saved);
      notify(saved.activo ? 'Ahora es visible en la tienda' : 'Quedó oculto en la tienda');
    } catch (e) { notify(e.message, true); }
  };

  const remove = async (item) => {
    try {
      await api(`${section}?id=${encodeURIComponent(item.id)}`, { method: 'DELETE' });
      setData((d) => ({ ...d, [section]: d[section].filter((x) => x.id !== item.id) }));
      notify('Eliminado');
    } catch (e) { notify(e.message, true); }
    setConfirm(null);
  };

  const sorted = [...items].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || String(a.nombre || a.titulo).localeCompare(String(b.nombre || b.titulo)));

  return (
    <section className="a-section">
      <header className="a-section-head">
        <div><h1>{meta.title}</h1><p>{meta.help}</p></div>
        <button type="button" className="btn-gold" onClick={() => setEditing({ ...BLANK[section], categoria: data.categorias[0]?.id || '' })}><Plus size={18} /> Nuevo {meta.single}</button>
      </header>

      {sorted.length === 0 ? (
        <div className="a-empty"><p>Aún no hay {meta.title.toLowerCase()}.</p><button type="button" className="btn-gold" onClick={() => setEditing({ ...BLANK[section] })}><Plus size={18} /> Crear el primero</button></div>
      ) : (
        <ul className="a-list">
          {sorted.map((item) => {
            const thumb = thumbOf(section, item, data);
            return (
              <li key={item.id} className={`a-row ${item.activo ? '' : 'a-row--off'}`}>
                {(section === 'productos' || section === 'combos' || section === 'banners') && (
                  <div className="a-row-thumb">{thumb ? <img src={thumb} alt="" /> : null}</div>
                )}
                <div className="a-row-info">
                  <strong>{item.nombre || item.titulo || 'Sin título'}</strong>
                  <span>{describe(section, item, data)}</span>
                </div>
                <span className={`a-pill ${item.activo ? 'a-pill--on' : ''}`}>{item.activo ? 'Visible' : 'Oculto'}</span>
                <div className="a-row-actions">
                  <button type="button" className="btn-chrome btn-icon btn-sm" onClick={() => toggle(item)} aria-label={item.activo ? 'Ocultar' : 'Mostrar'} title={item.activo ? 'Ocultar' : 'Mostrar'}>
                    {item.activo ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  {section === 'productos' && (
                    <button type="button" className="btn-chrome btn-icon btn-sm" title="Duplicar" aria-label="Duplicar" onClick={() => setEditing({ ...item, id: undefined, nombre: `${item.nombre} (copia)` })}><Copy size={16} /></button>
                  )}
                  <button type="button" className="btn-chrome btn-icon btn-sm" onClick={() => setEditing(item)} aria-label="Editar" title="Editar"><Pencil size={16} /></button>
                  {confirm === item.id ? (
                    <span className="a-confirm">¿Eliminar? <button type="button" className="link-btn danger" onClick={() => remove(item)}>Sí</button> <button type="button" className="link-btn" onClick={() => setConfirm(null)}>No</button></span>
                  ) : (
                    <button type="button" className="btn-chrome btn-icon btn-sm" onClick={() => setConfirm(item.id)} aria-label="Eliminar" title="Eliminar"><Trash2 size={16} /></button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <Editor section={section} item={editing} data={data} onCancel={() => setEditing(null)}
          onSaved={(saved, isNew) => { replace(saved); setEditing(null); notify(isNew ? 'Creado' : 'Cambios guardados'); }} />
      )}
    </section>
  );
}
