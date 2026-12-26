# Guaso · demo de hamburguesería

Landing de demostración para una hamburguesería **ficticia** de San Miguel de Tucumán. El local, los precios, la dirección, el teléfono y el horario son inventados. Las fotos son de [Unsplash](https://unsplash.com/license) y no muestran productos de ningún local.

## Idea

Guaso es una línea de colectivo que reparte hamburguesas: la cabecera es el cartel de recorrido (disco 381, la característica de Tucumán), la carta es una parada con chapas numeradas, el envío es un recorrido con costo y demora por barrio y el pedido es un boleto que se manda armado por WhatsApp.

## Qué hace

- Carta de cinco hamburguesas, una del mes y acompañamientos, con botón de sumar y contador.
- Boleto con subtotal, envío según el barrio, total, nombre, pago y aclaraciones. Arma el mensaje y abre WhatsApp (el número es de mentira).
- Estado "en servicio / fuera de servicio" calculado con la hora de Tucumán, incluidos los turnos que pasan la medianoche.
- El pedido y los datos de entrega sobreviven a una recarga o a volver de WhatsApp (sessionStorage: se borran al cerrar la pestaña).
- Fuera de horario, el mensaje avisa para cuándo es el pedido.
- En celular, la foto queda pegada arriba y cambia con la chapa que se está leyendo.
- Datos estructurados de restaurante y carta para buscadores (hoy con `noindex`, por ser una demo).
- Accesible: navegación con teclado, foco visible, regiones en vivo para cantidades y total, movimiento reducido.

## Stack

- [Astro](https://astro.build) 7, salida estática, un solo script chico para el pedido.
- Big Shoulders y Sofia Sans variables, autohospedadas (solo el subconjunto latino).
- Fotos desde el CDN de Unsplash con `srcset`; recorte propio para celular; solo la foto de la línea elegida carga de entrada.

## Correr en local

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run check    # revisa tipos y plantillas
```

## Dónde se cambia el contenido

- `src/data/guaso.ts`: carta, precios, fotos, recorrido de envío, horario, WhatsApp y dirección.
- `src/styles/global.css`: tokens de diseño.
- `docs/auditoria-2026-12-26.md`: última auditoría y crítica, con lo que se corrigió.
- `DESIGN.md`, `PRODUCT.md` y `.impeccable/`: sistema visual y producto, para seguir trabajando con Impeccable.

## Publicar

Es un sitio estático: sirve en Cloudflare Pages (comando `npm run build`, carpeta `dist`), Netlify o cualquier hosting.

El repo trae el mismo esquema que la demo del arquitecto: la acción `Publicar preview` compila cada push a `main` en la rama `publicado`, y `worker/worker.js` es un Worker de Cloudflare que sirve esa rama. El Worker lee los archivos sin credenciales, así que solo funciona con el repo público.

## Para un cliente real

Cambiar fotos, carta y precios, número de WhatsApp, dirección y horario en `src/data/guaso.ts`; quitar `noindex` en `src/layouts/Base.astro`, la línea "Precios de muestra" y el aviso de demo del pie.
