# SW La Élite Equina — tienda PWA de gorras

Tienda virtual en React (Vite) instalable como app (PWA). Negro, blanco y oro cromado, botones redondeados 3D.

## Qué hace

- **Catálogo de 10 gorras** a $45.000 c/u. Las fotos de una misma gorra están juntas en una sola tarjeta (se deslizan).
- **Detalle de cada gorra** con pestañas: Detalles, Talla (única ajustable, 60 cm), Relieve (bordado 3D o parche) y Beneficios, mostradas sobre la foto de la gorra de ese color.
- **Carrito** guardado en el dispositivo.
- **Pedido en 4 pasos**: envío (nacional suma $20.000) → datos de envío → pago con QR (Nequi y Bre-B) → comprobante.
- **El pedido no se pierde**: queda guardado en el dispositivo; si el cliente sale a su banco y vuelve (o recarga), la tienda reabre el pedido en el mismo paso.
- **Al terminar** se abre WhatsApp al 313 620 2519 con el ticket, los productos, el total y los datos de envío ya escritos.
- **Base de datos (Cloudflare D1)**: cada pedido y su comprobante se guardan en la tabla `pedidos`. El mensaje de WhatsApp incluye un enlace privado para ver el comprobante.

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera dist/
```

## Publicación en Cloudflare Pages

```bash
npx wrangler login
npx wrangler d1 create sw-elite-equina-pedidos   # copia el database_id en wrangler.toml
npm run db:init                                  # crea la tabla pedidos
npm run deploy
```

Ver pedidos: panel de Cloudflare → Storage & Databases → D1 → `sw-elite-equina-pedidos` → Console:

```sql
SELECT ticket, creado, nombre, celular, ciudad, total, metodo_pago FROM pedidos ORDER BY creado DESC;
```

## Personalizar

- Productos, precio y envío: `src/data.js`.
- Fotos de gorras: `public/images/gorras/` · QR de pago: `public/images/pagos/`.
- Funciones del servidor: `functions/api/`.

## Créditos de fotos de caballos

Fotos de caballos de paso fino de Wikimedia Commons, con licencias libres Creative Commons (CC BY-SA 3.0). Los autores aparecen en el sitio, debajo de cada foto y en el pie de página.
