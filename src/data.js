export const PRICE = 45000;
export const NATIONAL_SHIPPING = 20000;
export const STORE_PHONE = '573136202519';
export const STORE_PHONE_LABEL = '313 620 2519';

const imgs = (slug, n) => Array.from({ length: n }, (_, i) => `/images/gorras/${slug}-${i + 1}.webp`);

/*
  line: 'bordado' = caballo bordado 3D en relieve · 'parche' = parche equino en relieve
  views: índice de la foto que mejor muestra cada nota (frente, espalda) dentro de images
*/
export const products = [
  {
    id: 'aventurero-negra', line: 'bordado', name: 'El Aventurero Negra',
    color: 'Negro con visera blanca', swatch: ['#0a0a0a', '#f3f0e8'],
    fabric: 'Tela dril resistente', images: imgs('aventurero-negra', 4), views: { front: 0, back: 3 },
    description: 'Caballo bordado en 3D con contorno plateado, visera blanca con sello bordado y firma lateral “El Aventurero”.',
  },
  {
    id: 'aventurero-gamuza', line: 'bordado', name: 'El Aventurero Gamuza',
    color: 'Arena con visera negra', swatch: ['#b59a78', '#151515'],
    fabric: 'Gamuza suave al tacto', images: imgs('aventurero-gamuza', 4), views: { front: 0, back: 3 },
    description: 'Gamuza tono arena con caballo bordado en relieve, costura contrastante en la visera y parche lateral.',
  },
  {
    id: 'la-cumbre-cafe', line: 'bordado', name: 'La Cumbre Café',
    color: 'Café chocolate', swatch: ['#4a3128', '#7b6a55'],
    fabric: 'Gamuza suave al tacto', images: imgs('la-cumbre-cafe', 4), views: { front: 0, back: 2 },
    description: 'Gamuza café con caballo bordado en relieve, firma “La Cumbre” y cinta interior estampada.',
  },
  {
    id: 'firma-negra', line: 'bordado', name: 'Edición Firma Negra',
    color: 'Negro con interior rojo', swatch: ['#0d0d0d', '#c0161c'],
    fabric: 'Gamuza y visera tipo cuero', images: imgs('firma-negra', 3), views: { front: 0, back: 0 },
    description: 'Caballo bordado en 3D con contorno plateado, firma bordada en la visera e interior rojo con caballo estampado.',
  },
  {
    id: 'parche-negra-dorada', line: 'parche', name: 'Parche Dorado Negra',
    color: 'Negro con parche dorado', swatch: ['#0b0b0b', '#b78a45'],
    fabric: 'Tela dril resistente', images: imgs('parche-negra-dorada', 1), views: { front: 0, back: 0 },
    description: 'Parche equino dorado en relieve sobre negro profundo, con visera en gamuza camel.',
  },
  {
    id: 'parche-azul', line: 'parche', name: 'Parche Dorado Azul',
    color: 'Azul noche con visera camel', swatch: ['#1d2a55', '#a77b4c'],
    fabric: 'Tela dril resistente', images: imgs('parche-azul', 1), views: { front: 0, back: 0 },
    description: 'Azul noche con parche equino dorado en relieve y visera en gamuza camel.',
  },
  {
    id: 'parche-roja', line: 'parche', name: 'Parche Negro Roja',
    color: 'Rojo con visera negra', swatch: ['#c3141b', '#111'],
    fabric: 'Tela dril resistente', images: imgs('parche-roja', 1), views: { front: 0, back: 0 },
    description: 'Rojo intenso con parche equino negro en relieve y visera negra tipo cuero.',
  },
  {
    id: 'parche-arena', line: 'parche', name: 'Parche Negro Arena',
    color: 'Arena con visera negra', swatch: ['#c9a982', '#141414'],
    fabric: 'Tela dril resistente', images: imgs('parche-arena', 1), views: { front: 0, back: 0 },
    description: 'Tono arena con parche equino negro y dorado en relieve, visera negra tipo cuero.',
  },
  {
    id: 'parche-crema', line: 'parche', name: 'Parche Dorado Crema',
    color: 'Crema con visera camel', swatch: ['#e4d6bf', '#b08a5c'],
    fabric: 'Tela dril resistente', images: imgs('parche-crema', 1), views: { front: 0, back: 0 },
    description: 'Crema claro con parche equino dorado en relieve y visera en dos tonos.',
  },
  {
    id: 'parche-total-black', line: 'parche', name: 'Parche Total Black',
    color: 'Negro total', swatch: ['#050505', '#2a2a2a'],
    fabric: 'Tela dril resistente', images: imgs('parche-total-black', 1), views: { front: 0, back: 0 },
    description: 'Negro sobre negro: parche equino en relieve tono a tono y visera tipo cuero.',
  },
].map((p) => ({ ...p, price: PRICE }));

export const lines = {
  bordado: { label: 'Bordado 3D', note: 'Bordado 3D en relieve' },
  parche: { label: 'Parche equino', note: 'Parche equino en relieve' },
};

export const horses = [
  { src: '/images/caballos/hero.webp', alt: 'Caballo de paso fino alazán en un potrero', author: 'Arsdelicata', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Puerto_rican-Paso-Fino-Horse-chestnut.jpg' },
  { src: '/images/caballos/prototipo.webp', alt: 'Caballo criollo colombiano de paso, alazán', author: 'Auguemv', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Prototipo_caballo_criollo_colombiano.jpg' },
  { src: '/images/caballos/andadura.webp', alt: 'Caballo de paso pinto en exhibición', author: 'Arsdelicata', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Andadura-pinto-horse-IMG_0973.JPG' },
  { src: '/images/caballos/cabalgata.webp', alt: 'Jinetes con sombrero sobre caballos de paso fino', author: 'Arsdelicata', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Paso-Fino-Manati2009_729-_Platanera_Dorada.JPG' },
  { src: '/images/caballos/palomino.webp', alt: 'Caballo de paso fino palomino en pista', author: 'Arsdelicata', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Manati2009_483-_Platanera_Dorada.JPG' },
];

export const money = (value) => new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', maximumFractionDigits: 0,
}).format(value);

export const DEPARTAMENTOS = [
  'Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá',
  'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila',
  'La Guajira', 'Magdalena', 'Meta', 'Nariño', 'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda',
  'San Andrés y Providencia', 'Santander', 'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada',
];
