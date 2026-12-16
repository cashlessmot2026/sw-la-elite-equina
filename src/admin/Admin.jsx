import { useCallback, useEffect, useState } from 'react';
import {
  ExternalLink, FolderTree, LayoutGrid, Menu, LogOut, Megaphone, Package, Percent, Settings, ShoppingBag, Type,
} from 'lucide-react';
import { api, AuthError, session } from './api.js';
import AdminOrders from './AdminOrders.jsx';
import AdminCatalog from './AdminCatalog.jsx';
import { AdminSettings, AdminTexts } from './AdminPage.jsx';
import './admin.css';

const NAV = [
  { id: 'pedidos', label: 'Pedidos', icon: ShoppingBag },
  { id: 'productos', label: 'Productos', icon: Package },
  { id: 'combos', label: 'Combos', icon: LayoutGrid },
  { id: 'promociones', label: 'Promociones', icon: Percent },
  { id: 'banners', label: 'Banners', icon: Megaphone },
  { id: 'categorias', label: 'Categorías', icon: FolderTree },
  { id: 'textos', label: 'Textos y fotos', icon: Type },
  { id: 'ajustes', label: 'Ajustes', icon: Settings },
];

function Login({ onLogin }) {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const s = await api('login', { method: 'POST', body: { usuario, clave } });
      session.set(s);
      onLogin(s);
    } catch (err) { setError(err.message); }
    setBusy(false);
  };
  return (
    <main className="a-login">
      <form className="a-login-card" onSubmit={submit}>
        <span className="monogram" aria-hidden="true"><span className="chrome-text">SW</span></span>
        <h1>Panel de la tienda</h1>
        <label className="a-field"><span className="a-label">Usuario</span><input value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="username" autoFocus required /></label>
        <label className="a-field"><span className="a-label">Contraseña</span><input type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" required /></label>
        {error && <p className="a-error" role="alert">{error}</p>}
        <button type="submit" className="btn-gold btn-block" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </main>
  );
}

export default function Admin() {
  const [auth, setAuth] = useState(session.get);
  const [view, setView] = useState(() => (window.location.hash.slice(1) && NAV.some((n) => n.id === window.location.hash.slice(1)) ? window.location.hash.slice(1) : 'pedidos'));
  const [data, setData] = useState(null);
  const [toast, setToast] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.title = 'Panel · SW La Élite Equina';
    const meta = document.createElement('meta');
    meta.name = 'robots'; meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const notify = useCallback((text, isError = false) => {
    setToast({ text, isError });
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(null), isError ? 5000 : 2800);
  }, []);

  const handleError = useCallback((e) => {
    if (e instanceof AuthError) { setAuth(null); setData(null); }
    notify(e.message, true);
  }, [notify]);

  const safeNotify = useCallback((text, isError) => {
    if (isError && /sesión/i.test(text)) { setAuth(session.get()); if (!session.get()) setData(null); }
    notify(text, isError);
  }, [notify]);

  useEffect(() => {
    if (!auth) return;
    api('datos').then(setData).catch(handleError);
  }, [auth, handleError]);

  const go = (id) => { setView(id); setMenuOpen(false); window.history.replaceState(null, '', `#${id}`); window.scrollTo(0, 0); };
  const logout = () => { session.clear(); setAuth(null); setData(null); };

  if (!auth) return <Login onLogin={setAuth} />;

  return (
    <div className="a-shell">
      <aside className={`a-side ${menuOpen ? 'a-side--open' : ''}`}>
        <div className="a-brand"><span className="monogram monogram--small" aria-hidden="true"><span className="chrome-text">SW</span></span><span>Panel</span></div>
        <nav aria-label="Secciones del panel">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} className={view === id ? 'a-nav on' : 'a-nav'} onClick={() => go(id)} aria-current={view === id ? 'page' : undefined}>
              <Icon size={20} /> {label}
            </button>
          ))}
        </nav>
        <div className="a-side-foot">
          <a className="a-nav" href="/" target="_blank" rel="noopener noreferrer"><ExternalLink size={20} /> Ver la tienda</a>
          <button type="button" className="a-nav" onClick={logout}><LogOut size={20} /> Cerrar sesión ({auth.usuario})</button>
        </div>
      </aside>
      <button type="button" className="a-menu btn-gold btn-sm" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen}>
        <Menu size={16} /> {NAV.find((n) => n.id === view)?.label} · Menú
      </button>

      <main className="a-main">
        {!data ? <p className="a-muted">Cargando…</p> : (
          <>
            {view === 'pedidos' && <AdminOrders notify={safeNotify} />}
            {['productos', 'combos', 'promociones', 'banners', 'categorias'].includes(view) && (
              <AdminCatalog key={view} section={view} data={data} setData={setData} notify={safeNotify} />
            )}
            {view === 'textos' && <AdminTexts config={data.config} setConfig={(c) => setData((d) => ({ ...d, config: c }))} notify={safeNotify} />}
            {view === 'ajustes' && <AdminSettings config={data.config} setConfig={(c) => setData((d) => ({ ...d, config: c }))} notify={safeNotify} user={auth.usuario} />}
          </>
        )}
      </main>

      {toast && <div className={`toast ${toast.isError ? 'toast--error' : ''}`} role={toast.isError ? 'alert' : 'status'}>{toast.text}</div>}
    </div>
  );
}
