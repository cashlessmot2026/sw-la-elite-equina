CREATE TABLE IF NOT EXISTS pedidos (
  ticket TEXT PRIMARY KEY,
  creado TEXT NOT NULL,
  nombre TEXT NOT NULL,
  cedula TEXT,
  celular TEXT NOT NULL,
  correo TEXT,
  departamento TEXT,
  ciudad TEXT,
  direccion TEXT,
  barrio TEXT,
  indicaciones TEXT,
  envio_nacional INTEGER NOT NULL DEFAULT 0,
  productos TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  envio INTEGER NOT NULL,
  total INTEGER NOT NULL,
  metodo_pago TEXT,
  comprobante_clave TEXT NOT NULL,
  comprobante_tipo TEXT,
  comprobante TEXT
);
CREATE INDEX IF NOT EXISTS pedidos_creado ON pedidos (creado);
