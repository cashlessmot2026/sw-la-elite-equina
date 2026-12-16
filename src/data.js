// Catálogo base. Se usa para cargar la base de datos la primera vez y como respaldo sin conexión.
const imgs = (slug, n) => Array.from({ length: n }, (_, i) => `/images/gorras/${slug}-${i + 1}.webp`);

export const BASE_CATEGORIES = [
  {
    id: 'bordado', nombre: 'Bordado 3D', nota: 'Bordado 3D en relieve', orden: 1, activo: true,
    detalle: 'El caballo se borda sobre una base de espuma, por eso sobresale de la tela y se siente al tacto. El contorno se remata con hilo para que no pierda la forma.',
  },
  {
    id: 'parche', nombre: 'Parche equino', nota: 'Parche equino en relieve', orden: 2, activo: true,
    detalle: 'El parche frontal tiene el caballo grabado en relieve y va cosido a la tela, con bordes firmes que no se deshilachan.',
  },
];

const p = (id, categoria, nombre, color, swatch, material, n, vista_espalda, descripcion, orden) => ({
  id, categoria, nombre, color, swatch, material, imagenes: imgs(id, n), vista_frente: 0, vista_espalda, descripcion, precio: 45000, orden, activo: true,
});

export const BASE_PRODUCTS = [
  p('aventurero-negra', 'bordado', 'El Aventurero Negra', 'Negro con visera blanca', ['#0a0a0a', '#f3f0e8'], 'Tela dril resistente', 4, 3,
    'Caballo bordado en 3D con contorno plateado, visera blanca con sello bordado y firma lateral “El Aventurero”.', 1),
  p('aventurero-gamuza', 'bordado', 'El Aventurero Gamuza', 'Arena con visera negra', ['#b59a78', '#151515'], 'Gamuza suave al tacto', 4, 3,
    'Gamuza tono arena con caballo bordado en relieve, costura contrastante en la visera y parche lateral.', 2),
  p('la-cumbre-cafe', 'bordado', 'La Cumbre Café', 'Café chocolate', ['#4a3128', '#7b6a55'], 'Gamuza suave al tacto', 4, 2,
    'Gamuza café con caballo bordado en relieve, firma “La Cumbre” y cinta interior estampada.', 3),
  p('firma-negra', 'bordado', 'Edición Firma Negra', 'Negro con interior rojo', ['#0d0d0d', '#c0161c'], 'Gamuza y visera tipo cuero', 3, 0,
    'Caballo bordado en 3D con contorno plateado, firma bordada en la visera e interior rojo con caballo estampado.', 4),
  p('parche-negra-dorada', 'parche', 'Parche Dorado Negra', 'Negro con parche dorado', ['#0b0b0b', '#b78a45'], 'Tela dril resistente', 1, 0,
    'Parche equino dorado en relieve sobre negro profundo, con visera en gamuza camel.', 5),
  p('parche-azul', 'parche', 'Parche Dorado Azul', 'Azul noche con visera camel', ['#1d2a55', '#a77b4c'], 'Tela dril resistente', 1, 0,
    'Azul noche con parche equino dorado en relieve y visera en gamuza camel.', 6),
  p('parche-roja', 'parche', 'Parche Negro Roja', 'Rojo con visera negra', ['#c3141b', '#111111'], 'Tela dril resistente', 1, 0,
    'Rojo intenso con parche equino negro en relieve y visera negra tipo cuero.', 7),
  p('parche-arena', 'parche', 'Parche Negro Arena', 'Arena con visera negra', ['#c9a982', '#141414'], 'Tela dril resistente', 1, 0,
    'Tono arena con parche equino negro y dorado en relieve, visera negra tipo cuero.', 8),
  p('parche-crema', 'parche', 'Parche Dorado Crema', 'Crema con visera camel', ['#e4d6bf', '#b08a5c'], 'Tela dril resistente', 1, 0,
    'Crema claro con parche equino dorado en relieve y visera en dos tonos.', 9),
  p('parche-total-black', 'parche', 'Parche Total Black', 'Negro total', ['#050505', '#2a2a2a'], 'Tela dril resistente', 1, 0,
    'Negro sobre negro: parche equino en relieve tono a tono y visera tipo cuero.', 10),
];

export const money = (value) => new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', maximumFractionDigits: 0,
}).format(Number(value) || 0);

export const DEPARTAMENTOS = [
  'Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá',
  'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila',
  'La Guajira', 'Magdalena', 'Meta', 'Nariño', 'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda',
  'San Andrés y Providencia', 'Santander', 'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada',
];

export const phoneLabel = (wa) => {
  const d = String(wa || '').replace(/\D/g, '').replace(/^57/, '');
  return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : d;
};
