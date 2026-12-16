import { useEffect, useState } from 'react';
import { Check, FileText, PackageSearch, X } from 'lucide-react';
import { ESTADOS } from '../../shared/defaults.js';
import { money } from '../data.js';
import { loadMyOrders } from '../lib/order.js';

const fmt = (iso) => (iso ? new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }) : '');
const FLOW = ESTADOS.filter((e) => e !== 'Cancelado');

/* El cliente consulta el estado de su pedido y descarga la guía de envío. */
export default function Tracker({ initialTicket = '', initialPhone = '', onClose }) {
  const mine = loadMyOrders();
  const [ticket, setTicket] = useState(initialTicket || mine[0]?.ticket || '');
  const [phone, setPhone] = useState(initialPhone || mine.find((o) => o.ticket === (initialTicket || mine[0]?.ticket))?.phone || '');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const search = async (t = ticket, p = phone) => {
    setBusy(true); setError(''); setResult(null);
    try {
      const res = await fetch(`/api/seguimiento?ticket=${encodeURIComponent(t.trim())}&celular=${encodeURIComponent(p)}`);
      const data = await res.json();
      if (!res.ok) setError(data.error || 'No pudimos consultar el pedido.');
      else setResult(data);
    } catch {
      setError('Sin conexión. Revisa tu internet y vuelve a intentarlo.');
    }
    setBusy(false);
  };

  useEffect(() => {
    if (ticket && phone.replace(/\D/g, '').length >= 10) search();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // Solo al abrir: consulta automática si ya hay datos guardados.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reached = result ? FLOW.indexOf(result.estado) : -1;

  return (
    <div className="overlay overlay--center" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="checkout tracker" role="dialog" aria-modal="true" aria-labelledby="tracker-title">
        <header className="checkout-head">
          <div><h2 id="tracker-title">Rastrear mi pedido</h2><p>Consulta el estado y la guía de envío</p></div>
          <button type="button" className="btn-chrome btn-icon" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
        </header>
        <div className="checkout-main tracker-body">
          <form className="tracker-form" onSubmit={(e) => { e.preventDefault(); search(); }}>
            <label className="field"><span>Ticket</span><input value={ticket} onChange={(e) => setTicket(e.target.value.toUpperCase())} placeholder="SWE-261215-ABCD" required /></label>
            <label className="field"><span>Celular del pedido</span><input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="3001234567" required /></label>
            <button type="submit" className="btn-gold" disabled={busy}><PackageSearch size={18} /> {busy ? 'Buscando…' : 'Consultar'}</button>
          </form>
          {mine.length > 0 && !result && (
            <div className="my-orders">
              <span>Pedidos hechos desde este celular:</span>
              {mine.map((o) => (
                <button type="button" key={o.ticket} className="btn-chrome btn-sm" onClick={() => { setTicket(o.ticket); setPhone(o.phone); search(o.ticket, o.phone); }}>{o.ticket}</button>
              ))}
            </div>
          )}
          {error && <p className="form-problem" role="alert">{error}</p>}

          {result && (
            <div className="track-result">
              <div className="track-head">
                <div><span>Pedido</span><b>{result.ticket}</b></div>
                <div><span>Estado</span><b className={`status status--${FLOW.indexOf(result.estado) === -1 ? 'off' : 'on'}`}>{result.estado}</b></div>
              </div>

              {result.estado === 'Cancelado' ? (
                <p className="lead">Este pedido fue cancelado. Escríbenos por WhatsApp si tienes dudas.</p>
              ) : (
                <ol className="timeline">
                  {FLOW.map((estado, i) => {
                    const when = result.historial.filter((h) => h.estado === estado).pop();
                    return (
                      <li key={estado} className={i <= reached ? 'done' : ''}>
                        <span className="step-dot">{i <= reached ? <Check size={15} /> : i + 1}</span>
                        <div><strong>{estado}</strong>{when && <small>{fmt(when.fecha)}</small>}</div>
                      </li>
                    );
                  })}
                </ol>
              )}

              {(result.guiaNumero || result.guiaUrl) && (
                <div className="guide-card">
                  <h3>Guía de envío</h3>
                  {result.guiaEmpresa && <p>Transportadora: <b>{result.guiaEmpresa}</b></p>}
                  {result.guiaNumero && <p>Número de guía: <b>{result.guiaNumero}</b></p>}
                  {result.guiaUrl && <a className="btn-gold" href={result.guiaUrl} target="_blank" rel="noopener noreferrer"><FileText size={18} /> Ver la guía</a>}
                </div>
              )}

              <ul className="track-items">
                {result.productos.map((l) => <li key={`${l.tipo}:${l.id}`}><span>{l.cantidad} × {l.nombre}</span><span>{money(l.precio * l.cantidad)}</span></li>)}
                {result.envio > 0 && <li><span>Envío nacional</span><span>{money(result.envio)}</span></li>}
                <li className="sum-total"><span>Total</span><b>{money(result.total)}</b></li>
              </ul>
              <p className="hint">Pedido del {fmt(result.creado)} · Envío a {result.ciudad}, {result.departamento}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
