# Criterio profesional: qué hace que un motion graphic parezca de estudio

Resumen de lo que dicen escuelas y estudios (School of Motion, el equipo de motion de Figma, PremiumBeat, análisis de vídeos de producto de Apple y guías de vídeo vertical de 2025-2026), pasado a reglas que se pueden medir o comprobar. Cada regla dice de dónde sale y si la fuente da cifras o no. Las cifras de las guías de plataformas vienen de blogs de herramientas, sin método publicado: tómalas como punto de partida, no como ley.

## Las reglas

| # | Criterio | Regla | Fuente |
|---|---|---|---|
| 1 | **Nada lineal** | Toda animación acelera y frena (ease in/out). Velocidad constante = mecánico; sin peso = «flotante» | Figma, PremiumBeat |
| 2 | **Anticipación, rebote y asiento** | Antes del gesto, un contragesto pequeño; al llegar, se pasa un poco y se asienta. Ni de menos ni de más | Figma, PremiumBeat (los 12 principios de Disney) |
| 3 | **Seguimiento** | Lo que para no para entero: las partes sueltas siguen un poco y se doblan según su material | PremiumBeat |
| 4 | **Un plano, una idea** | Cada plano cuenta una sola cosa, con aire alrededor del objeto | Análisis de Apple |
| 5 | **Un solo color fuerte** | Fondo oscuro o claro y un solo color que grita, el de la marca. Nunca color vivo sobre color vivo | Análisis de Apple |
| 6 | **Dos tipografías como mucho** | Las mismas, usadas igual en todo el vídeo | Análisis de Apple |
| 7 | **Transiciones que casi no se ven** | Un plano se desliza en el siguiente. Pocas transiciones y bien hechas antes que muchas vistosas | Apple, School of Motion |
| 8 | **Corte en el punto más rápido** | El match cut va en el pico de velocidad: en un gesto de 12 fotogramas, se corta en el 6 y el siguiente plano entra por el 7 | School of Motion, Figma |
| 9 | **Match cut por forma o por movimiento** | El objeto queda en el mismo sitio y con la misma forma a los dos lados del corte (el botón se convierte en el clip). Se comprueban tres cosas: movimiento, encuadre y sonido | School of Motion |
| 10 | **Corte en acción** | El gesto empieza en un plano y termina en el siguiente (la mano toca, la puerta se abre) | School of Motion |
| 11 | **Música atada al corte** | El tempo de la música manda en el montaje; los efectos, solo en los golpes clave | Apple, Figma |
| 12 | **Movimiento en el primer segundo** | La plataforma decide hacia los 1,5 s; algo tiene que moverse con intención antes del primer segundo y el primer texto, antes de 0,5 s | OpusClip (blog de producto, sin método) |
| 13 | **La promesa en el primer fotograma** | El primer fotograma ya enseña el resultado o lo promete; abre una pregunta que el vídeo cierra | OpusClip |
| 14 | **Planos cortos en vertical** | Planos de apoyo de 1-2 s; si un plano dura más, un empujón de cámara del 10-30 % en 8-12 fotogramas | VIDIO (blog de producto) |
| 15 | **Transiciones verticales rápidas** | Barrido vertical en 6-8 fotogramas, o un flash, mejor que un fundido lento | VIDIO |
| 16 | **Lo que se lee, en la zona segura** | Textos dentro de la zona segura; lo nuevo aparece en el tercio de arriba y la acción va en el tercio central | VIDIO; aquí manda la zona x 65-888, y 288-1248 |
| 17 | **Se entiende sin sonido** | Gran parte de la primera visión es sin sonido: cada idea lleva su rótulo | OpusClip, innegociable 2 |
| 18 | **Desenfoque de movimiento** | En lo que va rápido y en los barridos (direccional, en la dirección del gesto) | VIDIO, Remotion |

## Cómo se pasa a un vídeo de la skill

- **Reglas 1-3** ya están en `sp()`, `E.out` y la anticipación de `pulso.ts` (`P.antes`). Falta el **seguimiento** (regla 3): una etiqueta o una sombra que llega 2-3 fotogramas después que su tarjeta.
- **Reglas 4-6**: antes de montar, cuenta los colores vivos del fotograma. Las fotos de fondo se pasan a tonos de la marca y oscuros (`references/recursos.md`), porque si no, compiten con el naranja.
- **Reglas 7-10**: cada cambio de escena se diseña como un **match cut** (el objeto que se queda) o un **corte en acción** (el gesto que cruza), y se corta en su fotograma más rápido, que además cae en un golpe (`references/ritmo.md`).
- **Reglas 12-13**: la calma del principio no puede ser un plano quieto. Movimiento antes de 1 s y la promesa en el primer fotograma: el resultado (los clips) se ve 0,5 s antes de volver a la calma, o el primer rótulo ya es la pregunta.
- **Regla 14**: en un tramo largo sin cortes (el carril de clips), un empujón de cámara del 15 % en 10 fotogramas en cada primer tiempo de compás.

## Revisión con este criterio

Antes de entregar, pasa esta lista sobre la hoja de contacto y `sincronia.py`:

1. ¿Algo se mueve antes del fotograma 30 y hay texto antes del 15?
2. ¿Cada plano cuenta una sola idea? ¿Cuántos colores vivos hay en el fotograma más cargado? (objetivo: 1 + neutros)
3. ¿Cada cambio de escena es un match cut o un corte en acción, cortado en su fotograma más rápido y en un golpe?
4. ¿Algún plano pasa de 2 s sin un empujón de cámara?
5. ¿Hay alguna animación lineal o que llegue sin asentarse?
6. ¿Se entiende con el sonido apagado?

## Recetas probadas en «Pulso v3/v4»

- **Promesa en el primer fotograma (regla 13):** los primeros 25 fotogramas enseñan el resultado (el carril de clips ya lleno, con un rótulo de una línea) con un pequeño empujón hacia atrás, y salen con un barrido vertical de 6 fotogramas (`E.in` más desenfoque) hacia la calma. El mayor salto del barrido cae unos 4 fotogramas después de empezar: empieza 4 antes del golpe. Medido: 3 de 3 cortes en golpe.
- **Match cut (reglas 8-9):** el botón se esconde en su tarjeta y una copia suya se estira con `E.in` hasta el rectángulo del primer clip, llegando a su máxima velocidad justo en el drop; el clip real lo releva con su muelle. El destello del drop baja al 45 % para que se lea el relevo.
- **Seguimiento (regla 3):** las etiquetas y las sombras leen la posición de su tarjeta 3 fotogramas antes (`posClip(i, f - 3)`) y la sombra se desplaza `-vx * 0.5`.
- **Un solo color fuerte (regla 5):** fotos a `saturate(0.25-0.45) sepia(0.3) hue-rotate(-8 a -12deg)`.
- **Empujón (regla 14):** un 15 % en 10 fotogramas en el primer tiempo de compás de un plano largo, que se suelta en la anticipación del siguiente.
