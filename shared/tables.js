// Columnas que el panel puede editar en cada tabla. Tipos: text, int, bool, json.
export const TABLES = {
  categorias: { id: 'text', nombre: 'text', nota: 'text', detalle: 'text', orden: 'int', activo: 'bool' },
  productos: {
    id: 'text', nombre: 'text', categoria: 'text', color: 'text', swatch: 'json', material: 'text', descripcion: 'text',
    precio: 'int', imagenes: 'json', vista_frente: 'int', vista_espalda: 'int', orden: 'int', activo: 'bool',
  },
  combos: { id: 'text', nombre: 'text', descripcion: 'text', precio: 'int', precio_antes: 'int', imagenes: 'json', incluye: 'json', orden: 'int', activo: 'bool' },
  promociones: { id: 'text', nombre: 'text', tipo: 'text', valor: 'int', alcance: 'text', objetivo: 'text', inicio: 'text', fin: 'text', etiqueta: 'text', activo: 'bool' },
  banners: { id: 'text', titulo: 'text', texto: 'text', imagen: 'text', boton: 'text', enlace: 'text', orden: 'int', activo: 'bool' },
};

export function parseRow(table, row) {
  const cols = TABLES[table];
  const out = {};
  for (const [k, type] of Object.entries(cols)) {
    const v = row[k];
    if (type === 'json') { try { out[k] = v ? JSON.parse(v) : []; } catch { out[k] = []; } }
    else if (type === 'bool') out[k] = !!v;
    else if (type === 'int') out[k] = v === null || v === undefined || v === '' ? null : Number(v);
    else out[k] = v ?? '';
  }
  return out;
}

export function toDbValue(type, v) {
  if (type === 'json') return JSON.stringify(Array.isArray(v) ? v : []);
  if (type === 'bool') return v ? 1 : 0;
  if (type === 'int') return v === null || v === undefined || v === '' ? null : Math.round(Number(v)) || 0;
  return String(v ?? '').slice(0, 2000);
}
