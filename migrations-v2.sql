-- v2: catálogo administrable, estados de pedido y guías de envío
ALTER TABLE pedidos ADD COLUMN estado TEXT NOT NULL DEFAULT 'Pendiente de verificación';
ALTER TABLE pedidos ADD COLUMN historial TEXT;
ALTER TABLE pedidos ADD COLUMN guia_empresa TEXT;
ALTER TABLE pedidos ADD COLUMN guia_numero TEXT;
ALTER TABLE pedidos ADD COLUMN guia_archivo TEXT;
ALTER TABLE pedidos ADD COLUMN nota_admin TEXT;
ALTER TABLE pedidos ADD COLUMN actualizado TEXT;

CREATE TABLE IF NOT EXISTS categorias (id TEXT PRIMARY KEY, nombre TEXT NOT NULL, nota TEXT, detalle TEXT, orden INTEGER DEFAULT 0, activo INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS productos (id TEXT PRIMARY KEY, nombre TEXT NOT NULL, categoria TEXT, color TEXT, swatch TEXT, material TEXT, descripcion TEXT,
  precio INTEGER NOT NULL DEFAULT 0, imagenes TEXT, vista_frente INTEGER DEFAULT 0, vista_espalda INTEGER DEFAULT 0, orden INTEGER DEFAULT 0, activo INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS combos (id TEXT PRIMARY KEY, nombre TEXT NOT NULL, descripcion TEXT, precio INTEGER NOT NULL DEFAULT 0, precio_antes INTEGER,
  imagenes TEXT, incluye TEXT, orden INTEGER DEFAULT 0, activo INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS promociones (id TEXT PRIMARY KEY, nombre TEXT NOT NULL, tipo TEXT NOT NULL DEFAULT 'porcentaje', valor INTEGER NOT NULL DEFAULT 0,
  alcance TEXT NOT NULL DEFAULT 'todo', objetivo TEXT, inicio TEXT, fin TEXT, etiqueta TEXT, activo INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS banners (id TEXT PRIMARY KEY, titulo TEXT, texto TEXT, imagen TEXT, boton TEXT, enlace TEXT, orden INTEGER DEFAULT 0, activo INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS config (clave TEXT PRIMARY KEY, valor TEXT);
CREATE TABLE IF NOT EXISTS archivos (id TEXT PRIMARY KEY, tipo TEXT NOT NULL, datos TEXT NOT NULL, creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS intentos_login (ip TEXT NOT NULL, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS intentos_ip ON intentos_login (ip, ts);
CREATE INDEX IF NOT EXISTS pedidos_estado ON pedidos (estado);
