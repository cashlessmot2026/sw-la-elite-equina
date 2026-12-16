# SW La Élite Equina — tienda PWA de gorras

Tienda virtual en React (Vite) instalable como app (PWA), con panel de administración oculto. Negro, blanco y oro cromado, botones redondeados 3D.

## Tienda

- **Catálogo** de gorras, combos y banners de promoción, todo editable desde el panel. Las fotos de una misma gorra se agrupan en una sola tarjeta.
- **Detalle de cada gorra** con pestañas: Detalles, Talla (única, 60 cm), Relieve y Beneficios.
- **Promociones automáticas** (% o precio fijo; para toda la tienda, una categoría o una gorra; con fechas). El servidor vuelve a calcular todos los precios.
- **Pedido en 4 pasos**: envío (el valor del envío nacional se edita en el panel) → datos → pago con QR (Nequi y Bre-B) → comprobante.
- **El pedido no se pierde**: si el cliente sale a su banco y vuelve, la tienda lo reabre en el mismo paso.
- **Al terminar** se abre WhatsApp al número de la tienda con el ticket, los productos y los datos de envío.
- **Rastrear mi pedido** (botón “Mi pedido”): con el ticket y el celular, el cliente ve el estado y la guía de envío adjunta.

## Panel de administración

Dirección: `/admin` (no está enlazado desde la tienda).

- **Pedidos**: ver el comprobante y los datos del cliente, cambiar el estado, adjuntar la guía (número, transportadora y foto o PDF), avisar al cliente por WhatsApp.
- **Productos, Combos, Promociones, Banners y Categorías**: crear, editar, ocultar y eliminar, con subida de fotos.
- **Textos y fotos**: textos y fotos de la página de inicio.
- **Ajustes**: WhatsApp que recibe los pedidos, valor del envío, datos y QR de pago, cambio de usuario y contraseña.

El acceso se valida en el servidor (secretos de Cloudflare) y se bloquea tras 5 intentos fallidos en 15 minutos. Al cambiar la contraseña en el panel, la nueva queda guardada cifrada (PBKDF2) en la base de datos y reemplaza la de los secretos.

## Desarrollo

```bash
npm install
npm run build
# Servidor local con funciones y base de datos local. Crea .dev.vars con:
#   ADMIN_USER=admin  ADMIN_PASSWORD=...  SESSION_SECRET=(texto aleatorio largo)
npx wrangler d1 execute sw-elite-equina-pedidos --local --file=./schema.sql
npx wrangler d1 execute sw-elite-equina-pedidos --local --file=./migrations-v2.sql
npx wrangler d1 execute sw-elite-equina-pedidos --local --file=./seed.sql
npx wrangler pages dev dist
```

## Publicación en Cloudflare Pages

```bash
npx wrangler login
npm run db:init      # tabla de pedidos (solo la primera vez)
npm run db:migrate   # tablas del panel (solo la primera vez)
npm run db:seed      # catálogo inicial (no sobrescribe lo editado)
npx wrangler pages secret put ADMIN_USER --project-name sw-la-elite-equina
npx wrangler pages secret put ADMIN_PASSWORD --project-name sw-la-elite-equina
npx wrangler pages secret put SESSION_SECRET --project-name sw-la-elite-equina
npm run deploy
```

## Estructura

- `src/` tienda (React) · `src/admin/` panel (se carga solo en `/admin`).
- `functions/api/` API del servidor · `functions/api/admin/` API del panel (requiere sesión).
- `shared/` precios, valores por defecto y utilidades usadas por la tienda y el servidor.

## Créditos

Foto de portada: caballo de paso fino, Wikimedia Commons (CC BY-SA 3.0). El autor aparece en el pie de página mientras se use esa foto.
