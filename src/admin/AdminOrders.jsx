import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, FileText, MessageCircle, RefreshCw, Save, Search, Upload } from 'lucide-react';
import { api } from './api.js';
import { uploadFile } from './fields.jsx';
import { ESTADOS } from '../../shared/defaults.js';
import { money } from '../data.js';

const fmt = (iso) => (iso ? new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }) : '');
const statusClass = (e) => `a-status a-status--${ESTADOS.indexOf(e)}`;

function customerMessage(o, form) {
  const track = `${window.location.origin}/?pedido=${o.ticket}`;
  const lines = [
    `Hola ${String(o.nombre).split(' ')[0]}, te saludamos de SW La Élite Equina.`,
    `Tu pedido *${o.ticket}* está en estado: *${form.estado}*.`,
  ];
  if (form.guia_numero) lines.push(`Transportadora: ${form.guia_empresa || '—'}`, `Número de guía: *${form.guia_numero}*`);
  lines.push('', `Puedes ver el estado y la guía aquí: ${track}`, '(Consulta con tu ticket y tu celular).');
  return lines.join('\n');
}

function OrderCard({ order, onSaved, notify }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    estado: order.estado, guia_empresa: order.guia_empresa || '', guia_numero: order.guia_numero || '',
    guia_archivo: order.guia_archivo || '', nota_admin: order.nota_admin || '',
  });
  const [guideUrl, setGuideUrl] = useState(order.guiaUrl);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef(null);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const dirty = ['estado', 'guia_empresa', 'guia_numero', 'guia_archivo', 'nota_admin'].some((k) => (order[k] || '') !== (form[k] || ''));

  const pickGuide = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const up = await uploadFile(file);
      set('guia_archivo', up.id);
      setGuideUrl(up.url);
      notify('Guía subida. Toca “Guardar cambios” para dejarla en el pedido.');
    } catch (e) { notify(e.message, true); }
    setBusy(false);
  };

  const save = async () => {
    setBusy(true);
    try {
      const res = await api('pedidos', { method: 'PATCH', body: { ticket: order.ticket, ...form, guia_archivo: form.guia_archivo || null } });
      onSaved({ ...order, ...form, guiaUrl: form.guia_archivo ? guideUrl : '', estado: res.estado, historial: res.historial, actualizado: res.actualizado });
      notify('Pedido actualizado');
    } catch (e) { notify(e.message, true); }
    setBusy(false);
  };

  const phone = String(order.celular || '').replace(/\D/g, '').replace(/^57/, '');

  return (
    <li className={`a-order ${open ? 'a-order--open' : ''}`}>
      <button type="button" className="a-order-summary" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className="a-order-ticket">{order.ticket}</span>
        <span className="a-order-who">{order.nombre}<small>{order.ciudad}, {order.departamento}</small></span>
        <span className="a-order-date">{fmt(order.creado)}</span>
        <b className="a-order-total">{money(order.total)}</b>
        <span className={statusClass(order.estado)}>{order.estado}</span>
      </button>

      {open && (
        <div className="a-order-body">
          <div className="a-order-cols">
            <section>
              <h3>Cliente y envío</h3>
              <dl className="a-dl">
                <div><dt>Nombre</dt><dd>{order.nombre}</dd></div>
                <div><dt>Cédula</dt><dd>{order.cedula}</dd></div>
                <div><dt>Celular</dt><dd><a href={`https://wa.me/57${phone}`} target="_blank" rel="noopener noreferrer">{order.celular}</a></dd></div>
                {order.correo && <div><dt>Correo</dt><dd>{order.correo}</dd></div>}
                <div><dt>Dirección</dt><dd>{order.direccion}{order.barrio ? `, ${order.barrio}` : ''}</dd></div>
                <div><dt>Ciudad</dt><dd>{order.ciudad}, {order.departamento}</dd></div>
                {order.indicaciones && <div><dt>Indicaciones</dt><dd>{order.indicaciones}</dd></div>}
                <div><dt>Envío</dt><dd>{order.envio_nacional ? `Nacional (${money(order.envio)})` : 'Entrega local'}</dd></div>
              </dl>
            </section>
            <section>
              <h3>Productos y pago</h3>
              <ul className="a-lines">
                {order.productos.map((l) => <li key={`${l.tipo}:${l.id}`}><span>{l.cantidad} × {l.nombre}{l.detalle ? ` (${l.detalle})` : ''}</span><span>{money(l.precio * l.cantidad)}</span></li>)}
                <li><span>Subtotal</span><span>{money(order.subtotal)}</span></li>
                {order.envio > 0 && <li><span>Envío</span><span>{money(order.envio)}</span></li>}
                <li className="a-lines-total"><span>Total</span><b>{money(order.total)}</b></li>
              </ul>
              <p className="a-muted">Pagó con {order.metodo_pago}</p>
              <a className="btn-chrome btn-sm" href={order.comprobanteUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> Ver comprobante de pago</a>
            </section>
          </div>

          <section className="a-order-manage">
            <h3>Estado y guía de envío</h3>
            <div className="a-form-grid">
              <label className="a-field"><span className="a-label">Estado</span>
                <select value={form.estado} onChange={(e) => set('estado', e.target.value)}>{ESTADOS.map((e) => <option key={e}>{e}</option>)}</select>
              </label>
              <label className="a-field"><span className="a-label">Transportadora</span>
                <input value={form.guia_empresa} onChange={(e) => set('guia_empresa', e.target.value)} placeholder="Servientrega, Interrapidísimo…" list="transportadoras" />
              </label>
              <label className="a-field"><span className="a-label">Número de guía</span>
                <input value={form.guia_numero} onChange={(e) => set('guia_numero', e.target.value)} />
              </label>
              <div className="a-field"><span className="a-label">Foto o PDF de la guía</span>
                <div className="a-guide">
                  <input ref={fileInput} type="file" accept="image/*,application/pdf" hidden onChange={(e) => { pickGuide(e.target.files?.[0]); e.target.value = ''; }} />
                  <button type="button" className="btn-chrome btn-sm" onClick={() => fileInput.current?.click()} disabled={busy}><Upload size={16} /> {form.guia_archivo ? 'Cambiar guía' : 'Adjuntar guía'}</button>
                  {form.guia_archivo && guideUrl && <a href={guideUrl} target="_blank" rel="noopener noreferrer"><FileText size={16} /> Ver guía</a>}
                  {form.guia_archivo && <button type="button" className="link-btn danger" onClick={() => set('guia_archivo', '')}>Quitar</button>}
                </div>
              </div>
              <label className="a-field a-field--wide"><span className="a-label">Nota interna (el cliente no la ve)</span>
                <textarea rows="2" value={form.nota_admin} onChange={(e) => set('nota_admin', e.target.value)} />
              </label>
            </div>
            <div className="a-order-actions">
              <button type="button" className="btn-gold" onClick={save} disabled={busy || !dirty}><Save size={18} /> Guardar cambios</button>
              <a className="btn-chrome" href={`https://wa.me/57${phone}?text=${encodeURIComponent(customerMessage(order, form))}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={18} /> Avisar al cliente por WhatsApp
              </a>
            </div>
            {order.historial?.length > 0 && (
              <p className="a-muted">Historial: {order.historial.map((h) => `${h.estado} (${fmt(h.fecha)})`).join(' → ')}</p>
            )}
          </section>
        </div>
      )}
    </li>
  );
}

export default function AdminOrders({ notify }) {
  const [estado, setEstado] = useState('');
  const [q, setQ] = useState('');
  const [data, setData] = useState({ pedidos: [], conteo: {} });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api(`pedidos?estado=${encodeURIComponent(estado)}&q=${encodeURIComponent(q)}`));
    } catch (e) { notify(e.message, true); }
    setLoading(false);
  }, [estado, q, notify]);

  useEffect(() => {
    const t = setTimeout(load, q ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  const total = Object.values(data.conteo).reduce((t, n) => t + n, 0);

  return (
    <section className="a-section">
      <header className="a-section-head">
        <div><h1>Pedidos</h1><p>Revisa el comprobante, cambia el estado y adjunta la guía. El cliente lo ve en “Rastrear mi pedido”.</p></div>
        <button type="button" className="btn-chrome" onClick={load}><RefreshCw size={18} /> Actualizar</button>
      </header>
      <div className="a-filters">
        <div className="a-chips">
          <button type="button" className={estado === '' ? 'a-chip on' : 'a-chip'} onClick={() => setEstado('')}>Todos <b>{total}</b></button>
          {ESTADOS.map((e) => (
            <button type="button" key={e} className={estado === e ? 'a-chip on' : 'a-chip'} onClick={() => setEstado(e)}>{e} <b>{data.conteo[e] || 0}</b></button>
          ))}
        </div>
        <label className="a-search"><Search size={18} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por ticket, nombre, celular o ciudad" /></label>
      </div>
      <datalist id="transportadoras">
        {['Servientrega', 'Interrapidísimo', 'Coordinadora', 'Envía', 'TCC', 'Deprisa', '4-72'].map((t) => <option key={t} value={t} />)}
      </datalist>
      {loading && !data.pedidos.length ? <p className="a-muted">Cargando pedidos…</p> : data.pedidos.length === 0 ? (
        <div className="a-empty"><p>{q || estado ? 'Ningún pedido coincide con el filtro.' : 'Todavía no hay pedidos. Aparecerán aquí cuando un cliente envíe su comprobante.'}</p></div>
      ) : (
        <ul className="a-orders">
          {data.pedidos.map((o) => (
            <OrderCard key={o.ticket} order={o} notify={notify}
              onSaved={(saved) => setData((d) => ({ ...d, pedidos: d.pedidos.map((x) => (x.ticket === saved.ticket ? saved : x)) }))} />
          ))}
        </ul>
      )}
    </section>
  );
}
