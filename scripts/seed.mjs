// Genera seed.sql con el catálogo base para la primera carga de la base de datos.
import { writeFileSync } from 'node:fs';
import { BASE_CATEGORIES, BASE_PRODUCTS } from '../src/data.js';
import { TABLES, toDbValue } from '../shared/tables.js';

const q = (v) => (v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const insert = (table, row) => {
  const cols = Object.keys(TABLES[table]);
  return `INSERT OR IGNORE INTO ${table} (${cols.join(', ')}) VALUES (${cols.map((c) => q(toDbValue(TABLES[table][c], row[c]))).join(', ')});`;
};
const sql = [...BASE_CATEGORIES.map((c) => insert('categorias', c)), ...BASE_PRODUCTS.map((p) => insert('productos', p))].join('\n');
writeFileSync(new URL('../seed.sql', import.meta.url), `${sql}\n`);
console.log(`seed.sql: ${BASE_CATEGORIES.length} categorías, ${BASE_PRODUCTS.length} productos`);
