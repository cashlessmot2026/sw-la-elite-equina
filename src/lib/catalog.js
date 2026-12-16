import { useEffect, useState } from 'react';
import { DEFAULT_CONFIG } from '../../shared/defaults.js';
import { BASE_CATEGORIES, BASE_PRODUCTS } from '../data.js';

const KEY = 'swee-catalog-v2';

const FALLBACK = {
  categorias: BASE_CATEGORIES, productos: BASE_PRODUCTS, combos: [], promociones: [], banners: [], config: DEFAULT_CONFIG,
};

function cached() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY));
    return c?.productos ? { ...FALLBACK, ...c, config: { ...DEFAULT_CONFIG, ...c.config } } : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

/* Muestra al instante la última versión guardada y la actualiza con la base de datos. */
export function useCatalog() {
  const [catalog, setCatalog] = useState(cached);
  const [fresh, setFresh] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch('/api/catalogo')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        if (!alive || !data?.productos) return;
        const next = { ...FALLBACK, ...data, config: { ...DEFAULT_CONFIG, ...data.config } };
        setCatalog(next);
        try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* sin espacio: se usa la red */ }
      })
      .catch(() => {})
      .finally(() => alive && setFresh(true));
    return () => { alive = false; };
  }, []);

  return { ...catalog, fresh };
}

export const categoryOf = (catalog, id) => catalog.categorias.find((c) => c.id === id)
  || { id, nombre: 'Gorras', nota: 'Bordado en relieve', detalle: '' };
