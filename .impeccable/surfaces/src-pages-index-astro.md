---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: []
---

# Landing de Guaso (index)

Scope: una página, src/pages/index.astro. Mode: Persuade.
Audience: tucumanos de 18 a 40 que deciden dónde pedir a la noche desde el celular; dueños de locales que ven la demo.
Job: entender la carta y los precios en segundos, saber si está abierto y armar el pedido para mandarlo por WhatsApp.
Proof: carta corta con precios de demo, recorrido de envío con costo y demora por barrio, horario de servicio en vivo. Sin reseñas ni premios inventados.
Constraints: sin marcas reales, datos de contacto falsos, todo precio marcado como de demo, liviana en datos móviles.
Headless: la ronda de direcciones corrió degradada (sin catálogo ni página de decisión); se construye la dirección asignada sin presentarla.

## Direction contract

THESIS: Guaso es una línea de colectivo tucumana que reparte hamburguesas: la carta es una parada, el envío es un recorrido y el pedido es un boleto. Rechaza la hamburguesería de fondo negro con foto gigante y botón "pedí ya".

OWN-WORLD: Carrocería de colectivo pintada a mano: verde colectivo que ocupa la mitad de la página, franjas de esmalte blanco, cartel de recorrido amarillo con letras negras condensadas, número de línea en disco rojo freno. Chapas de parada apiladas con números grandes. Boleto de papel con borde troquelado y número de serie. Tipos: Big Shoulders para cartel y números, Sofia Sans para leer.

STORY: El visitante ve qué línea pasa (carta y precio), suma hamburguesas como quien elige su línea en la parada, ve en el recorrido si llega a su barrio y cuánto cuesta, y manda el boleto por WhatsApp.

FIRST VIEWPORT: Arriba, el cartel de recorrido a todo el ancho: disco 381, GUASO, rodillo de barrios que gira y estado en servicio o fuera de servicio con la hora de cierre. Debajo, sobre el verde, la parada: cinco chapas numeradas con nombre, precio y botón de sumar, y al lado la ventanilla con la foto de la línea elegida. En celular la ventanilla va arriba y las dos primeras chapas entran en pantalla. El boleto aparece fijo abajo apenas hay algo sumado.

FORM: candidato 6 de 7 por resonancia (cartel de recorrido y livery de colectivo tucumano), seed:470652b3c8507db6

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Signature interaction: el rodillo del cartel de recorrido rueda entre barrios, y al sumar una hamburguesa el boleto se perfora y el contador salta como una numeradora. Motion grammar: todo se mueve en vertical y por pasos, como un cartel de tela que rueda, con salida exponencial.

Open decisions: fotos de Unsplash sin verificar a simple vista desde este entorno; número de WhatsApp de mentira.
