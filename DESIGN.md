---
name: Guaso
description: Hamburguesería ficticia de Tucumán pintada como un colectivo de línea
colors:
  verde-colectivo: "#114634"
  verde-hondo: "#0b3125"
  verde-claro: "#1d5e47"
  cromo: "#9fb6ab"
  esmalte: "#f1f4ef"
  papel: "#fbfaf5"
  linea-papel: "#d7dbd2"
  amarillo-cartel: "#f4c21b"
  amarillo-hondo: "#e0ab00"
  rojo-freno: "#c8321a"
  rojo-hondo: "#a4260f"
  tinta: "#121915"
  tinta-suave: "#3f4a44"
  sobre-verde-2: "#bcd3c8"
  rodillo: "#0d0f0e"
typography:
  display:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "clamp(2.4rem, 5vw, 4.1rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.01em"
  marca:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "clamp(2.4rem, 7.5vw, 5rem)"
    fontWeight: 900
    lineHeight: 0.8
    letterSpacing: "-0.02em"
  titulo-chapa:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "clamp(1.35rem, 2.2vw, 1.65rem)"
    fontWeight: 800
    lineHeight: 1
  body:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 700
    letterSpacing: "0.05em"
rounded:
  chapa: "0.5rem"
  cartel: "0.75rem"
  pastilla: "999px"
  ventanilla: "clamp(1.25rem, 3vw, 2.5rem)"
spacing:
  margen: "clamp(1rem, 4vw, 2.5rem)"
  paso: "clamp(4rem, 9vw, 7.5rem)"
  ancho: "76rem"
components:
  boton-sumar:
    backgroundColor: "{colors.rojo-freno}"
    textColor: "#ffffff"
    rounded: "{rounded.pastilla}"
    padding: "0 1rem 0 0.8rem"
    height: "2.75rem"
  boton-sumar-hover:
    backgroundColor: "{colors.rojo-hondo}"
  contador:
    backgroundColor: "{colors.tinta}"
    textColor: "#ffffff"
    rounded: "{rounded.pastilla}"
    height: "2.75rem"
  chapa:
    backgroundColor: "{colors.esmalte}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.chapa}"
  cartel:
    backgroundColor: "{colors.amarillo-cartel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.cartel}"
  boleto:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    padding: "clamp(1.5rem, 3.5vw, 2.5rem) clamp(1.25rem, 3.5vw, 2.5rem)"
  mandar:
    backgroundColor: "{colors.rojo-freno}"
    textColor: "#ffffff"
    rounded: "{rounded.pastilla}"
    height: "3.5rem"
---

# Design System: Guaso

## Overview

**Creative North Star: "La línea 381"**

Guaso se lee como un colectivo tucumano que reparte hamburguesas. La carrocería verde es el fondo de la página, el cartel de recorrido amarillo es la cabecera, la carta es una parada con chapas numeradas y el pedido es un boleto de papel troquelado. Cada pieza nueva tiene que poder nombrarse con algo del colectivo o la parada.

Se rechaza la hamburguesería de fondo negro con foto gigante y botón "pedí ya", y también el minimalismo crema con una hamburguesa girando.

**Key Characteristics:**
- Pintura plana de carrocería: verde, franjas de esmalte, amarillo de cartel y rojo de freno, sin degradés que imiten metal o vidrio.
- Letras condensadas de cartel en mayúsculas para todo lo que se lee de lejos; sans legible para lo demás.
- Números grandes como en las chapas de parada y en el disco de línea.
- Movimiento vertical y por pasos, como un cartel de tela que rueda.

## Colors

Paleta comprometida: el verde colectivo ocupa la mayor parte de la página y el resto son colores de cartel y de chapa.

### Primary
- **Verde colectivo** (#114634): fondo de carrocería en carta, recorrido, horario.
- **Verde hondo** (#0b3125): sección del boleto y marco del cartel.

### Secondary
- **Amarillo cartel** (#f4c21b): cartel de recorrido, números de chapa, énfasis del título y la línea del recorrido.
- **Rojo freno** (#c8321a): disco de línea, botones de sumar y de mandar, ramal especial.

### Neutral
- **Esmalte** (#f1f4ef): chapas de la parada, franjas de carrocería y sección de combinación.
- **Papel** (#fbfaf5): el boleto.
- **Tinta** (#121915): letras sobre amarillo y esmalte; contador.
- **Rodillo** (#0d0f0e): ventana del cartel de tela, tablero de horario, pie.
- **Texto secundario sobre verde** (#bcd3c8): bajadas y notas sobre la carrocería.

### Named Rules
**The Pintura Plana Rule.** Todo color es pintura de carrocería: plano, sin degradé, sin brillo falso. El único degradé permitido es la máscara que funde los bordes del rodillo.

**The Un Rojo Rule.** El rojo freno marca la acción (sumar, mandar) y el ramal especial; no se usa para decorar.

## Typography

**Display:** Big Shoulders (variable, autohospedada) para cartel, títulos, nombres de chapa, precios y números. **Body:** Sofia Sans (variable, autohospedada) para leer.

### Hierarchy
- **Marca** (900, hasta 5rem, interlineado 0.8): solo el nombre en el cartel.
- **Display** (800, clamp 2.4–4.1rem, mayúsculas): título de la carta y de secciones.
- **Título de chapa** (800, 1.35–1.65rem, mayúsculas): nombres de hamburguesas y extras.
- **Precio** (Big Shoulders 800, números tabulares): siempre en display.
- **Body** (400, 1.0625rem, 1.5): descripciones y notas, medida máxima ~34rem.
- **Label** (700, 0.95rem, mayúsculas, 0.05em): navegación del cartel y rótulos.

## Layout

Contenedor de 76rem con margen fluido. Ritmo vertical de sección `clamp(4rem, 9vw, 7.5rem)`. La carta usa dos columnas (chapas 1.3fr, ventanilla 1fr) desde 72rem; debajo de 60rem pasa a una columna con la ventanilla arriba, apaisada (5:2, hasta 14rem de alto) y pegada al borde mientras pasan las chapas. En celular la navegación del cartel se desliza en horizontal y el boleto queda en una barra fija abajo.

## Elevation & Depth

Casi plano. Las chapas y la ventanilla llevan una sombra suave para separarse del verde; los marcos son anillos de color sólido (negro de goma y cromo pintado), nunca biseles.

**Shadow Vocabulary:**
- `0 8px 18px -12px rgb(0 0 0 / 0.6)`: chapa en reposo.
- `0 0 0 3px #f4c21b, 0 12px 24px -12px rgb(0 0 0 / 0.7)`: chapa elegida.
- `0 18px 24px rgb(0 0 0 / 0.35)` (drop-shadow): boleto.

## Shapes

Chapas de esquina apenas redondeada (0.5rem), cartel de 0.75rem, ventanillas muy redondeadas como las de un colectivo, botones en pastilla. El boleto tiene borde troquelado arriba y abajo (máscara de semicírculos).

## Components

- **Cartel de recorrido:** caja amarilla con disco rojo de línea, nombre, estado de servicio en pastilla negra y rodillo negro que rueda una sola vez por los barrios y se queda en el envío mínimo.
- **Chapa de parada:** número grande en bloque amarillo, nombre y detalle, precio y botón de sumar. Al elegirla se corre a la derecha con anillo amarillo.
- **Botón sumar / contador:** pastilla roja con ícono +; al sumar se transforma en contador negro con − y +. Foco visible rojo sobre claro, amarillo sobre verde.
- **Ventanilla:** foto de la línea elegida dentro de un marco de goma negra y anillo de cromo pintado. En celular acompaña el recorrido: muestra la chapa que pasa por el medio de la pantalla, con su nombre en un cartelito negro. Cada foto tiene que mostrar lo que dice la chapa (cantidad de medallones, panceta, pepinos).
- **Mapa de recorrido:** línea con paradas, costo y demora; la línea amarilla se dibuja al entrar en pantalla.
- **Tablero de horario:** fondo de rodillo, días en mayúsculas condensadas, el día de hoy en amarillo.
- **Boleto:** papel troquelado con número de serie, renglones con contador, totales y formulario; manda el pedido armado a WhatsApp. El número no cambia mientras dure el pedido. Después de mandar aparece un recuadro con el enlace directo y la opción de vaciarlo. Cada renglón nuevo se imprime de arriba hacia abajo con un destello amarillo.
- **Boletito:** al sumar desde la carta, un boleto chico viaja en arco del botón a la barra del pedido (640 ms). No aparece con movimiento reducido.

### Movimiento
Llegada: el cartel baja (720 ms), el título se descubre de abajo hacia arriba, las chapas se atornillan al caño una tras otra (80 ms entre cada una) y la foto sube como un cartel de tela. Al cambiar de línea, la foto nueva sube y tapa a la anterior (560 ms). El recorrido dibuja su línea y enciende las paradas en orden; la fila de hoy del horario gira como una paleta. Todo usa `cubic-bezier(0.16, 1, 0.3, 1)` y corre una sola vez. Con movimiento reducido no se desplaza nada: quedan fundidos y destellos de color.

## Do's and Don'ts

### Do:
- **Do** nombrar cada pieza nueva con algo del colectivo o la parada (cartel, chapa, boleto, ramal, recorrido).
- **Do** usar Big Shoulders para todo número y precio.
- **Do** marcar precios y datos comerciales como de muestra mientras sea una demo.

### Don't:
- **Don't** imitar cromo, vidrio o metal con degradés ni reflejos.
- **Don't** poner rótulos chicos encima de los títulos; el rótulo va debajo o al costado.
- **Don't** usar sombras duras desplazadas.
- **Don't** usar logos ni marcas reales.
