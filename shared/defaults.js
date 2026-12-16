// Valores iniciales de la tienda. El panel de administración los reemplaza desde la base de datos.
export const DEFAULT_CONFIG = {
  tienda_nombre: 'La Élite Equina',
  whatsapp: '573136202519',
  envio_nacional: 20000,
  anuncio: '',
  hero_titulo: 'La Élite Equina',
  hero_texto: 'Gorras con caballo bordado en relieve, hechas para quienes viven el paso fino colombiano.',
  hero_imagen: '/images/caballos/hero.webp',
  hero_boton: 'Elegir mi gorra',
  coleccion_titulo: 'La colección',
  coleccion_texto: 'Desliza cada tarjeta para ver todas las fotos de la gorra.',
  combos_titulo: 'Combos',
  combos_texto: 'Lleva más gorras y paga menos.',
  detalles_titulo: 'Lo que te llevas en cada gorra',
  detalles_texto: 'Las mismas notas valen para toda la colección. En el detalle de cada modelo las ves sobre la gorra de tu color.',
  detalle1_titulo: 'Talla única ajustable',
  detalle1_texto: 'Circunferencia de 60 cm con correa trasera de broches. Sirve para hombre y mujer.',
  detalle1_imagen: '/images/gorras/aventurero-gamuza-4.webp',
  detalle2_titulo: 'Bordado 3D en relieve',
  detalle2_texto: 'El caballo sobresale de la tela y se siente al tacto. En la línea de parche, el caballo va grabado en relieve.',
  detalle2_imagen: '/images/gorras/aventurero-negra-1.webp',
  detalle3_titulo: 'Beneficios',
  detalle3_imagen: '/images/gorras/firma-negra-1.webp',
  pie_texto: 'Pedidos y pagos por WhatsApp. Pagos con QR Nequi o Bre-B.',
  pago_titular: 'Silvia Wez',
  pago_llave: '3136202519',
  qr_nequi: '/images/pagos/nequi-qr.png',
  qr_nequi_descarga: '/images/pagos/nequi.png',
  qr_breb: '/images/pagos/bre-b-qr.png',
  qr_breb_descarga: '/images/pagos/bre-b.png',
};

export const ESTADOS = ['Pendiente de verificación', 'Pago confirmado', 'En preparación', 'Enviado', 'Entregado', 'Cancelado'];

export const HERO_CREDIT = {
  src: '/images/caballos/hero.webp', author: 'Arsdelicata', license: 'CC BY-SA 3.0',
  url: 'https://commons.wikimedia.org/wiki/File:Puerto_rican-Paso-Fino-Horse-chestnut.jpg',
};
