# Auditoría y crítica de Guaso · 26/12/2026

Hecha con los criterios `audit` y `critique` de Impeccable, en una sola pasada (sin segunda evaluación independiente). Se midió sobre la versión publicada (`4d3674d`) y sobre la corregida.

## Puntaje

| Auditoría técnica | Antes | Después |
|---|---|---|
| Accesibilidad | 2/4 | 4/4 |
| Rendimiento | 2/4 | 3/4 |
| Tokens y consistencia | 3/4 | 3/4 |
| Adaptación a celular | 2/4 | 4/4 |
| Integridad del código | 2/4 | 3/4 |
| **Total** | **11/20** | **17/20** |

Crítica de diseño (heurísticas de Nielsen, sin contar ayuda y documentación): 24/36 antes, 31/36 después. Lo que sostiene la nota es la idea: la línea de colectivo ordena toda la página y no se confunde con otra hamburguesería.

## Lo que se encontró y se corrigió

| Prioridad | Problema | Arreglo |
|---|---|---|
| P1 | La Simple (un medallón) mostraba una torre de varios medallones con panceta, y La Zafra (tres, con panceta) una doble con pepinos | Foto nueva de un medallón con cheddar para La Simple; la torre con panceta pasa a La Zafra |
| P1 | En celular, al elegir una hamburguesa la foto cambiaba fuera de la pantalla | La ventanilla queda pegada arriba, sigue a la chapa que se lee y lleva el nombre |
| P1 | Con teclado, cada + o − en el boleto perdía el foco y mandaba al inicio de la página | Los renglones se actualizan sin volver a crearse; al sacar uno, el foco pasa al siguiente |
| P1 | En escritorio la página se corría al cargar las fuentes (CLS 0,177; el límite bueno es 0,1) | Fuentes de respaldo con las mismas medidas: CLS 0,001 |
| P1 | Si el navegador no abría WhatsApp, no había otra salida ni señal de qué pasó | Después de mandar queda un enlace directo y la opción de vaciar el boleto |
| P2 | El celular bajaba fotos de 1280 × 1408 px para mostrar una franja | Recorte propio de 960 × 384: 80 % menos píxeles por foto |
| P2 | El lector de pantalla leía el error del nombre aunque no hubiera error, y repetía cantidad y total | El error se asocia solo cuando aparece; un único aviso con cantidad y total |
| P2 | El número de boleto cambiaba con cada suma | Un número por pedido, que también sobrevive a la recarga |
| P2 | Al recargar se perdían nombre, dirección y aclaraciones | Se guardan junto con el pedido hasta cerrar la pestaña |
| P2 | El pedido fuera de horario no lo aclaraba en el mensaje | El mensaje dice para cuándo es |
| P2 | El boleto no mostraba la demora | Demora según retiro o barrio |
| P2 | "Solo en enero", pero se podía pedir en diciembre | "Ramal especial del mes" |
| P2 | El rodillo terminaba en "Desde Barrio Norte", que no informa nada | Termina en "Envíos desde $1.200", calculado de los datos |
| P2 | WhatsApp aparecía como texto, sin enlace | Enlaces en envíos, dirección y pie |
| P2 | Las fuentes se guardaban en caché solo 5 minutos | Pasan a archivos con hash, en caché un año |
| P2 | Sin JavaScript quedaban botones que no hacían nada | Se ocultan y aparece el enlace a WhatsApp |
| P3 | Navegación y botones del boleto por debajo de 44 px | 44 px |
| P3 | Llegar a 20 unidades no avisaba nada | El botón se atenúa y se explica el tope |
| P3 | Sin datos estructurados, ícono para iOS ni descripción de la imagen para compartir | Agregados |
| P3 | Íconos, tipos y contador repetidos; barrios y horario escritos dos veces | Componente `Sumar`, `iconos.ts` y una sola fuente de datos |
| P3 | La publicación no revisaba tipos | `npm run check` antes de compilar |

## Lo que se probó

- Tipos: 0 errores. axe: 0 problemas en 320, 390, 768, 1024 y 1440 px, con y sin movimiento reducido, con ítems y con errores a la vista. axe deja el contraste sobre algunos fondos sin decidir.
- Pedido de punta a punta: retiro y envío, abierto y cerrado, validación, tope, teclado, recarga, datos guardados rotos y sin JavaScript.

## Pendiente

- Dependencias: `npm audit` marca avisos en paquetes que Astro usa para compilar (`css-what`, `domutils`). No llegan al sitio publicado y hoy la única salida automática es bajar a Astro 5, así que conviene esperar la actualización de Astro.
- La dirección es inventada, pero la calle existe. Con un cliente real se reemplaza.
- No se probó en un iPhone o Android físicos ni dentro del navegador de Instagram.
- Para un cliente real: fotos propias, quitar `noindex` y, si hace falta, medir pedidos.
