import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, Check, Copy, Download, FileText, ImagePlus, Lock, MapPin, Minimize2, PackageSearch, Share2, Truck, Upload,
} from 'lucide-react';
import { DEPARTAMENTOS, money, phoneLabel } from '../data.js';
import {
  buildMessage, compressImage, dataUrlToFile, fileToDataUrl, rememberOrder, totals, whatsappUrl,
} from '../lib/order.js';

const STEPS = [
  { id: 'envio', label: 'Envío' },
  { id: 'datos', label: 'Tus datos' },
  { id: 'pago', label: 'Pago' },
  { id: 'comprobante', label: 'Comprobante' },
];

const EMPTY_CUSTOMER = { name: '', doc: '', phone: '', email: '', department: '', city: '', address: '', neighborhood: '', notes: '' };

function Summary({ order, shippingPrice }) {
  const t = totals(order.items, order.national, shippingPrice);
  return (
    <div className="order-summary">
      <div className="ticket-head"><span>Ticket</span><b>{order.ticket}</b></div>
      <ul>
        {order.items.map((i) => <li key={`${i.tipo}:${i.id}`}><span>{i.cantidad} × {i.nombre}</span><span>{money(i.precio * i.cantidad)}</span></li>)}
      </ul>
      <div className="sum-row"><span>Subtotal</span><span>{money(t.subtotal)}</span></div>
      {order.national !== null && (
        <div className="sum-row"><span>{order.national ? 'Envío nacional' : 'Entrega local'}</span><span>{order.national ? money(t.shipping) : 'Sin recargo'}</span></div>
      )}
      <div className="sum-row sum-total"><span>Total a pagar</span><b>{money(t.total)}</b></div>
    </div>
  );
}

function Field({ label, name, value, onChange, error, as = 'input', children, ...rest }) {
  const Tag = as;
  return (
    <label className={`field ${error ? 'field--error' : ''} ${rest.wide ? 'field--wide' : ''}`}>
      <span>{label}</span>
      <Tag name={name} value={value} onChange={(e) => onChange(name, e.target.value)} aria-invalid={!!error} {...{ ...rest, wide: undefined }}>{children}</Tag>
      {error && <small role="alert">{error}</small>}
    </label>
  );
}

function validate(c) {
  const e = {};
  if (c.name.trim().length < 5) e.name = 'Escribe tu nombre y apellido.';
  if (!/^\d{6,11}$/.test(c.doc.replace(/\D/g, ''))) e.doc = 'Escribe tu número de cédula, solo números.';
  if (!/^3\d{9}$/.test(c.phone.replace(/\D/g, '').replace(/^57/, ''))) e.phone = 'Escribe un celular de 10 dígitos que empiece por 3.';
  if (c.email && !/^\S+@\S+\.\S+$/.test(c.email)) e.email = 'Revisa el correo o déjalo vacío.';
  if (!c.department) e.department = 'Elige el departamento.';
  if (c.city.trim().length < 3) e.city = 'Escribe la ciudad o municipio.';
  if (c.address.trim().length < 6) e.address = 'Escribe la dirección completa.';
  return e;
}

export default function Checkout({ order, config, update, onMinimize, onCancel, onDone, onTrack }) {
  const shippingPrice = Number(config.envio_nacional) || 0;
  const [errors, setErrors] = useState({});
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const fileInput = useRef(null);
  const panel = useRef(null);
  const customer = order.customer || EMPTY_CUSTOMER;
  const t = totals(order.items, order.national, shippingPrice);
  const stepIndex = STEPS.findIndex((s) => s.id === order.step);

  useEffect(() => { panel.current?.scrollTo({ top: 0 }); }, [order.step]);

  // Si la persona sale a pagar en su banco y cierra la pestaña sin querer, el navegador le avisa.
  useEffect(() => {
    if (!['pago', 'comprobante'].includes(order.step)) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [order.step]);

  const go = (step) => update({ step });
  const setField = (name, value) => {
    update({ customer: { ...customer, [name]: value } });
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const submitData = (e) => {
    e.preventDefault();
    const found = validate(customer);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = e.currentTarget.querySelector(`[name="${Object.keys(found)[0]}"]`);
      first?.focus();
      return;
    }
    go('pago');
  };

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(String(config.pago_llave));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { /* el número queda visible para copiarlo a mano */ }
  };

  const pickReceipt = async (file) => {
    setProblem('');
    if (!file) return;
    try {
      if (file.type === 'application/pdf') {
        if (file.size > 1024 * 1024) { setProblem('El PDF pesa más de 1 MB. Sube una captura de pantalla del comprobante.'); return; }
        update({ receipt: { dataUrl: await fileToDataUrl(file), name: file.name, type: 'application/pdf' } });
      } else if (file.type.startsWith('image/')) {
        const dataUrl = await compressImage(file);
        update({ receipt: { dataUrl, name: file.name.replace(/\.\w+$/, '') + '.jpg', type: 'image/jpeg' } });
      } else {
        setProblem('Sube una foto, una captura de pantalla o un PDF del comprobante.');
      }
    } catch {
      setProblem('No pudimos leer ese archivo. Toma una captura de pantalla del pago y súbela.');
    }
  };

  const sendOrder = async () => {
    if (!order.receipt) { setProblem('Adjunta el comprobante de pago para enviar tu pedido.'); return; }
    setBusy(true);
    setProblem('');
    // La ventana se abre antes de esperar al servidor para que el navegador no la bloquee.
    const waWindow = window.open('', '_blank');
    let receiptUrl = order.receiptUrl || null;
    let trackUrl = order.trackUrl || null;
    let items = order.items;
    if (!receiptUrl) {
      try {
        const res = await fetch('/api/pedidos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ticket: order.ticket, createdAt: order.createdAt, national: order.national,
            items: order.items.map((i) => ({ tipo: i.tipo, id: i.id, cantidad: i.cantidad })),
            customer, method: order.method, receipt: order.receipt,
          }),
        });
        if (res.ok) {
          const saved = await res.json();
          receiptUrl = saved.receiptUrl || null;
          trackUrl = saved.trackUrl || null;
          // El servidor confirma los precios vigentes; el mensaje usa esos valores.
          if (Array.isArray(saved.lines) && saved.lines.length) {
            items = saved.lines.map((l) => ({ ...l, imagen: order.items.find((i) => i.id === l.id)?.imagen }));
          }
        }
      } catch { /* sin conexión al servidor: el comprobante se adjunta en el chat */ }
    }
    const url = whatsappUrl(config.whatsapp, buildMessage({ ...order, items, customer }, { receiptUrl, trackUrl }, config));
    if (waWindow) waWindow.location.href = url;
    else window.location.href = url;
    if (receiptUrl) rememberOrder(order.ticket, customer.phone);
    update({ step: 'enviado', items, receiptUrl, trackUrl, sentAt: new Date().toISOString() });
    setBusy(false);
  };

  const reopenWhatsapp = () => window.open(whatsappUrl(config.whatsapp, buildMessage({ ...order, customer }, { receiptUrl: order.receiptUrl, trackUrl: order.trackUrl }, config)), '_blank');

  const shareReceipt = async () => {
    try {
      const file = await dataUrlToFile(order.receipt.dataUrl, order.receipt.name);
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: `Comprobante pedido ${order.ticket}` });
    } catch { /* la persona canceló el menú de compartir */ }
  };

  const canShareFiles = typeof navigator !== 'undefined' && !!navigator.canShare && !!order.receipt;

  return (
    <div className="overlay overlay--center checkout-overlay">
      <section className="checkout" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
        <header className="checkout-head">
          <div>
            <h2 id="checkout-title">{order.step === 'enviado' ? 'Pedido enviado' : 'Finaliza tu pedido'}</h2>
            <p>Ticket <b>{order.ticket}</b></p>
          </div>
          {order.step !== 'enviado' && (
            <button type="button" className="btn-chrome btn-icon" onClick={onMinimize} aria-label="Minimizar el pedido y seguir viendo la tienda" title="Minimizar: tu pedido queda guardado"><Minimize2 size={19} /></button>
          )}
        </header>

        {order.step !== 'enviado' && (
          <ol className="steps" aria-label="Pasos del pedido">
            {STEPS.map((s, i) => (
              <li key={s.id} className={i < stepIndex ? 'done' : i === stepIndex ? 'current' : ''} aria-current={i === stepIndex ? 'step' : undefined}>
                <span className="step-dot">{i < stepIndex ? <Check size={15} /> : i + 1}</span>
                <span className="step-label">{s.label}</span>
              </li>
            ))}
          </ol>
        )}

        <div className="checkout-body" ref={panel}>
          <div className="checkout-main">
            {order.step === 'envio' && (
              <div className="step-pane">
                <h3>¿Tu pedido es envío nacional?</h3>
                <p className="lead">El envío nacional llega a cualquier ciudad o municipio de Colombia y suma {money(shippingPrice)} al total.</p>
                <div className="choice-grid">
                  <button type="button" className={`choice ${order.national === true ? 'selected' : ''}`} aria-pressed={order.national === true} onClick={() => update({ national: true })}>
                    <Truck size={30} />
                    <strong>Sí, envío nacional</strong>
                    <span>Se suman {money(shippingPrice)} al pago</span>
                  </button>
                  <button type="button" className={`choice ${order.national === false ? 'selected' : ''}`} aria-pressed={order.national === false} onClick={() => update({ national: false })}>
                    <MapPin size={30} />
                    <strong>No, entrega local</strong>
                    <span>Sin recargo. Coordinamos la entrega por WhatsApp</span>
                  </button>
                </div>
                <div className="step-actions">
                  <button type="button" className="btn-gold" disabled={order.national === null} onClick={() => go('datos')}>Continuar con mis datos</button>
                </div>
              </div>
            )}

            {order.step === 'datos' && (
              <form className="step-pane" onSubmit={submitData} noValidate>
                <h3>¿A dónde enviamos tu pedido?</h3>
                <p className="lead">Usamos estos datos solo para la guía de envío y para contactarte.</p>
                <div className="form-grid">
                  <Field label="Nombre y apellido" name="name" value={customer.name} onChange={setField} error={errors.name} autoComplete="name" wide />
                  <Field label="Cédula" name="doc" value={customer.doc} onChange={setField} error={errors.doc} inputMode="numeric" />
                  <Field label="Celular" name="phone" value={customer.phone} onChange={setField} error={errors.phone} inputMode="tel" autoComplete="tel" placeholder="3001234567" />
                  <Field label="Correo (opcional)" name="email" value={customer.email} onChange={setField} error={errors.email} type="email" autoComplete="email" wide />
                  <Field label="Departamento" name="department" value={customer.department} onChange={setField} error={errors.department} as="select">
                    <option value="">Elige uno</option>
                    {DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
                  </Field>
                  <Field label="Ciudad o municipio" name="city" value={customer.city} onChange={setField} error={errors.city} autoComplete="address-level2" />
                  <Field label="Dirección" name="address" value={customer.address} onChange={setField} error={errors.address} autoComplete="street-address" placeholder="Calle 10 # 20-30, apto 401" wide />
                  <Field label="Barrio (opcional)" name="neighborhood" value={customer.neighborhood} onChange={setField} />
                  <Field label="Indicaciones (opcional)" name="notes" value={customer.notes} onChange={setField} placeholder="Casa esquinera, portería…" />
                </div>
                <div className="step-actions">
                  <button type="button" className="btn-chrome" onClick={() => go('envio')}><ArrowLeft size={18} /> Volver</button>
                  <button type="submit" className="btn-gold">Ir a pagar {money(t.total)}</button>
                </div>
              </form>
            )}

            {order.step === 'pago' && (
              <div className="step-pane">
                <h3>Paga {money(t.total)} con QR</h3>
                <p className="lead">Escanea un código desde la app de tu banco o de Nequi. También puedes descargarlo y subirlo en la opción “pagar con QR desde la galería”.</p>
                <div className="keep-open"><Lock size={18} /><span>Tu pedido queda guardado en este dispositivo. Puedes salir a tu banco, pagar y volver aquí: seguirás en este mismo paso.</span></div>
                <div className="qr-grid">
                  <article className={`qr-card ${order.method === 'nequi' ? 'selected' : ''}`}>
                    <h4>QR Nequi</h4>
                    <img src={config.qr_nequi} alt={`Código QR de Nequi a nombre de ${config.pago_titular}`} />
                    <a className="btn-chrome btn-sm" href={config.qr_nequi_descarga || config.qr_nequi} download="QR-Nequi-SW-Elite-Equina.png" onClick={() => update({ method: 'nequi' })}><Download size={16} /> Descargar QR</a>
                  </article>
                  <article className={`qr-card ${order.method === 'breb' ? 'selected' : ''}`}>
                    <h4>QR Bre-B</h4>
                    <img src={config.qr_breb} alt={`Código QR Bre-B a nombre de ${config.pago_titular}, llave @${config.pago_llave}`} />
                    <a className="btn-chrome btn-sm" href={config.qr_breb_descarga || config.qr_breb} download="QR-BreB-SW-Elite-Equina.png" onClick={() => update({ method: 'breb' })}><Download size={16} /> Descargar QR</a>
                  </article>
                </div>
                <div className="pay-key">
                  <span>Titular <b>{config.pago_titular}</b> · Llave Bre-B <b>@{config.pago_llave}</b></span>
                  <button type="button" className="btn-chrome btn-sm" onClick={copyKey}>{copied ? <><Check size={16} /> Copiado</> : <><Copy size={16} /> Copiar número</>}</button>
                </div>
                <fieldset className="method">
                  <legend>¿Con cuál pagaste?</legend>
                  <label><input type="radio" name="method" checked={order.method === 'nequi'} onChange={() => update({ method: 'nequi' })} /> Nequi</label>
                  <label><input type="radio" name="method" checked={order.method === 'breb'} onChange={() => update({ method: 'breb' })} /> Bre-B</label>
                </fieldset>
                <div className="step-actions">
                  <button type="button" className="btn-chrome" onClick={() => go('datos')}><ArrowLeft size={18} /> Volver</button>
                  <button type="button" className="btn-gold" onClick={() => go('comprobante')}>Ya pagué, adjuntar comprobante</button>
                </div>
              </div>
            )}

            {order.step === 'comprobante' && (
              <div className="step-pane">
                <h3>Adjunta tu comprobante de pago</h3>
                <p className="lead">Sube la captura de pantalla o el PDF que te dio tu banco al pagar {money(t.total)}.</p>
                <input ref={fileInput} type="file" accept="image/*,application/pdf" hidden onChange={(e) => pickReceipt(e.target.files?.[0])} />
                {order.receipt ? (
                  <div className="receipt-preview">
                    {order.receipt.type === 'application/pdf'
                      ? <div className="receipt-pdf"><FileText size={44} /><span>{order.receipt.name}</span></div>
                      : <img src={order.receipt.dataUrl} alt="Vista previa del comprobante" />}
                    <button type="button" className="btn-chrome btn-sm" onClick={() => fileInput.current?.click()}><ImagePlus size={16} /> Cambiar archivo</button>
                  </div>
                ) : (
                  <button type="button" className="dropzone" onClick={() => fileInput.current?.click()}
                    onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pickReceipt(e.dataTransfer.files?.[0]); }}>
                    <Upload size={34} />
                    <strong>Toca para subir el comprobante</strong>
                    <span>Foto, captura de pantalla o PDF</span>
                  </button>
                )}
                {problem && <p className="form-problem" role="alert">{problem}</p>}
                <p className="hint">Al enviar se abre WhatsApp con tu ticket y tus datos de envío listos para la tienda ({phoneLabel(config.whatsapp)}). Solo tienes que tocar enviar.</p>
                <div className="step-actions">
                  <button type="button" className="btn-chrome" onClick={() => go('pago')}><ArrowLeft size={18} /> Ver los QR</button>
                  <button type="button" className="btn-gold btn-whatsapp" disabled={busy || !order.receipt} onClick={sendOrder}>
                    {busy ? 'Enviando…' : 'Enviar pedido por WhatsApp'}
                  </button>
                </div>
              </div>
            )}

            {order.step === 'enviado' && (
              <div className="step-pane done-pane">
                <span className="done-seal"><Check size={40} /></span>
                <h3>¡Gracias, {customer.name.split(' ')[0]}!</h3>
                <p className="lead">Tu pedido <b>{order.ticket}</b> se abrió en WhatsApp con todos los datos. Toca enviar en el chat para que la tienda lo confirme.</p>
                {!order.receiptUrl && <p className="hint">Adjunta también la captura del comprobante en el chat de WhatsApp.</p>}
                <div className="done-actions">
                  <button type="button" className="btn-gold" onClick={reopenWhatsapp}>Abrir WhatsApp otra vez</button>
                  {order.receiptUrl && <button type="button" className="btn-chrome" onClick={() => onTrack(order.ticket, customer.phone)}><PackageSearch size={18} /> Ver el estado de mi pedido</button>}
                  {canShareFiles && <button type="button" className="btn-chrome" onClick={shareReceipt}><Share2 size={18} /> Compartir comprobante</button>}
                  <button type="button" className="btn-chrome" onClick={onDone}>Terminar y volver a la tienda</button>
                </div>
              </div>
            )}
          </div>

          <aside className="checkout-side">
            <Summary order={order} shippingPrice={shippingPrice} />
            {order.step !== 'enviado' && (
              confirmCancel ? (
                <div className="cancel-confirm">
                  <span>¿Cancelar este pedido? Tus gorras siguen en el carrito.</span>
                  <button type="button" className="link-btn danger" onClick={onCancel}>Sí, cancelar</button>
                  <button type="button" className="link-btn" onClick={() => setConfirmCancel(false)}>No</button>
                </div>
              ) : (
                <button type="button" className="link-btn" onClick={() => setConfirmCancel(true)}>Cancelar pedido</button>
              )
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
