import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

// El panel de administración solo se descarga al entrar a /admin.
const Admin = lazy(() => import('./admin/Admin.jsx'));
const isAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isAdmin ? <Suspense fallback={<div className="admin-loading">Cargando panel…</div>}><Admin /></Suspense> : <App />}
  </StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD && !isAdmin) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
