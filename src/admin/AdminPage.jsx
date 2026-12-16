import { useState } from 'react';
import { KeyRound, Save } from 'lucide-react';
import { api } from './api.js';
import { Field, ImageInput } from './fields.jsx';

const PAGE_GROUPS = [
  { title: 'Encabezado', fields: [
    ['tienda_nombre', 'Nombre de la tienda', 'text'],
    ['anuncio', 'Franja de anuncio arriba de todo', 'text', 'Ej: Envío gratis por compras desde $150.000. Vacío para ocultarla.'],
  ] },
  { title: 'Portada', fields: [
    ['hero_titulo', 'Título grande', 'text'], ['hero_texto', 'Texto', 'textarea'], ['hero_boton', 'Texto del botón', 'text'],
    ['hero_imagen', 'Foto de la portada', 'image'],
  ] },
  { title: 'Colección y combos', fields: [
    ['coleccion_titulo', 'Título de la colección', 'text'], ['coleccion_texto', 'Texto de la colección', 'textarea'],
    ['combos_titulo', 'Título de combos', 'text'], ['combos_texto', 'Texto de combos', 'textarea'],
  ] },
  { title: 'Sección de detalles', fields: [
    ['detalles_titulo', 'Título', 'text'], ['detalles_texto', 'Texto', 'textarea'],
    ['detalle1_titulo', 'Tarjeta 1: título', 'text'], ['detalle1_texto', 'Tarjeta 1: texto', 'textarea'], ['detalle1_imagen', 'Tarjeta 1: foto', 'image'],
    ['detalle2_titulo', 'Tarjeta 2: título', 'text'], ['detalle2_texto', 'Tarjeta 2: texto', 'textarea'], ['detalle2_imagen', 'Tarjeta 2: foto', 'image'],
    ['detalle3_titulo', 'Tarjeta 3: título', 'text'], ['detalle3_imagen', 'Tarjeta 3: foto', 'image'],
  ] },
  { title: 'Pie de página', fields: [['pie_texto', 'Texto del pie de página', 'textarea']] },
];

const SETTINGS_GROUPS = [
  { title: 'Pedidos', fields: [
    ['whatsapp', 'WhatsApp que recibe los pedidos', 'tel', 'Celular de 10 dígitos. Los pedidos nuevos llegan a este número.'],
    ['envio_nacional', 'Valor del envío nacional (COP)', 'number', 'Se suma al total cuando el cliente elige envío nacional. 0 para envío gratis.'],
  ] },
  { title: 'Datos de pago', fields: [
    ['pago_titular', 'Titular de las cuentas', 'text'], ['pago_llave', 'Llave Bre-B (número)', 'text'],
    ['qr_nequi', 'QR Nequi (se muestra)', 'qr'], ['qr_nequi_descarga', 'QR Nequi (para descargar)', 'qr', 'Imagen completa que el cliente descarga. Puede ser la misma.'],
    ['qr_breb', 'QR Bre-B (se muestra)', 'qr'], ['qr_breb_descarga', 'QR Bre-B (para descargar)', 'qr'],
  ] },
];

function ConfigForm({ groups, config, setConfig, notify }) {
  const keys = groups.flatMap((g) => g.fields.map((f) => f[0]));
  const [form, setForm] = useState(() => Object.fromEntries(keys.map((k) => [k, config[k] ?? ''])));
  const [busy, setBusy] = useState(false);
  const dirty = keys.some((k) => String(form[k] ?? '') !== String(config[k] ?? ''));
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const changed = Object.fromEntries(keys.filter((k) => String(form[k] ?? '') !== String(config[k] ?? '')).map((k) => [k, form[k]]));
      const res = await api('config', { method: 'PUT', body: changed });
      setConfig(res.config);
      setForm(Object.fromEntries(keys.map((k) => [k, res.config[k] ?? ''])));
      notify('Cambios publicados en la tienda');
    } catch (err) { notify(err.message, true); }
    setBusy(false);
  };

  return (
    <form onSubmit={save} className="a-config">
      {groups.map((g) => (
        <fieldset key={g.title} className="a-card">
          <legend>{g.title}</legend>
          <div className="a-form-grid">
            {g.fields.map(([k, label, type, hint]) => (
              <Field key={k} label={label} hint={hint} wide={type === 'textarea' || type === 'image' || type === 'qr'}>
                {type === 'textarea' && <textarea rows="3" value={form[k]} onChange={(e) => set(k, e.target.value)} />}
                {type === 'text' && <input value={form[k]} onChange={(e) => set(k, e.target.value)} />}
                {type === 'tel' && <input inputMode="tel" value={String(form[k]).replace(/^57(?=3\d{9}$)/, '')} onChange={(e) => set(k, e.target.value)} />}
                {type === 'number' && <input type="number" min="0" step="100" value={form[k]} onChange={(e) => set(k, e.target.value)} />}
                {(type === 'image' || type === 'qr') && <ImageInput value={form[k]} onChange={(v) => set(k, v)} png={type === 'qr'} />}
              </Field>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="a-sticky-save">
        <span>{dirty ? 'Tienes cambios sin publicar.' : 'Todo está publicado.'}</span>
        <button type="submit" className="btn-gold" disabled={busy || !dirty}><Save size={18} /> {busy ? 'Publicando…' : 'Publicar cambios'}</button>
      </div>
    </form>
  );
}

function PasswordForm({ notify, user }) {
  const [form, setForm] = useState({ usuario: user, actual: '', nueva: '', repetir: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (form.nueva.length < 8) { setError('La nueva contraseña debe tener al menos 8 caracteres.'); return; }
    if (form.nueva !== form.repetir) { setError('Las contraseñas nuevas no coinciden.'); return; }
    setBusy(true);
    try {
      await api('clave', { method: 'POST', body: { usuario: form.usuario, actual: form.actual, nueva: form.nueva } });
      setForm((f) => ({ ...f, actual: '', nueva: '', repetir: '' }));
      notify('Contraseña cambiada. Úsala la próxima vez que entres.');
    } catch (err) { setError(err.message); }
    setBusy(false);
  };
  return (
    <form onSubmit={save} className="a-card">
      <h2 className="a-card-title"><KeyRound size={20} /> Usuario y contraseña del panel</h2>
      <div className="a-form-grid">
        <Field label="Usuario"><input value={form.usuario} onChange={(e) => set('usuario', e.target.value)} autoComplete="username" /></Field>
        <Field label="Contraseña actual"><input type="password" value={form.actual} onChange={(e) => set('actual', e.target.value)} autoComplete="current-password" required /></Field>
        <Field label="Nueva contraseña" hint="Mínimo 8 caracteres."><input type="password" value={form.nueva} onChange={(e) => set('nueva', e.target.value)} autoComplete="new-password" required /></Field>
        <Field label="Repite la nueva contraseña"><input type="password" value={form.repetir} onChange={(e) => set('repetir', e.target.value)} autoComplete="new-password" required /></Field>
      </div>
      {error && <p className="a-error" role="alert">{error}</p>}
      <button type="submit" className="btn-gold" disabled={busy}>{busy ? 'Guardando…' : 'Cambiar contraseña'}</button>
    </form>
  );
}

export function AdminTexts({ config, setConfig, notify }) {
  return (
    <section className="a-section">
      <header className="a-section-head"><div><h1>Textos y fotos</h1><p>Lo que ves en la página de inicio. Los cambios se publican al tocar “Publicar cambios”.</p></div></header>
      <ConfigForm groups={PAGE_GROUPS} config={config} setConfig={setConfig} notify={notify} />
    </section>
  );
}

export function AdminSettings({ config, setConfig, notify, user }) {
  return (
    <section className="a-section">
      <header className="a-section-head"><div><h1>Ajustes</h1><p>WhatsApp de pedidos, valor del envío, datos de pago y acceso al panel.</p></div></header>
      <ConfigForm groups={SETTINGS_GROUPS} config={config} setConfig={setConfig} notify={notify} />
      <PasswordForm notify={notify} user={user} />
    </section>
  );
}
