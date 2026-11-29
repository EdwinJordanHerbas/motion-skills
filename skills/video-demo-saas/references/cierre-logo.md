# Cierre de marca «gota de cristal»

**Regla:** cada vez que un vídeo presenta o cierra con un logo (NeumorStudio, Clipemos o el de un cliente), el logo entra con este cierre. Lo pidió el usuario el 24 nov 2026 tras ver el final de «Dale forma»: «muy profesional y muy creativo, mantén siempre esa compostura». No se rediseña en cada vídeo. Solo cambian el logo, el lema y el nombre.

El código está en `assets/codigo/cierre-logo/` (ver su `LEEME.md`). Las cifras son las del original (Forma, fotogramas 704-900) y el módulo lo calca fotograma a fotograma.

## Los golpes

| Fotograma | Qué pasa | Sonido (banco liquid glass) |
|---|---|---|
| 0-46 | Una gota de cristal cae hacia la cámara encima de la última escena. Dentro ya se ve la hoja de porcelana, y al llegar la tapa entera: es el corte | `lente` en 22 |
| 46-54 | Hoja de porcelana quieta. Una gota pequeña entra rodando desde abajo hasta el inicio del logo | — |
| 54-108 | La gota recorre el logo como una pluma y lo deja dibujado en tinta por donde pasa; refracta lo que tiene debajo | `deslizar` en 54 |
| 108-132 | Salta en arco (300 px de alto) y cae en el acento: el punto de la n, el cabezal de Clipemos | `gota` y `golpe` en 132 |
| 132-148 | Se llena de tinta desde abajo, se aplana con un pequeño rebote y se vuelve el acento | `elastico` en 138 |
| 152 | El lema sube letra a letra tras su máscara; la última palabra va en serif cursiva | `toque` en 156 |
| 170 | El nombre, pequeño y gris, debajo | `ok` en 172 |
| 196 | Fin (6,5 s). Sin la lente son 150 fotogramas (5 s) | — |

## Por qué funciona

- **Un solo objeto lo hace todo.** La misma gota corta la escena, dibuja el logo y se convierte en su acento. No hay fundidos ni piezas que aparezcan solas.
- **Un foco cada vez.** Primero el logo, luego el acento, luego el lema y al final el nombre. Cada cosa entra cuando la anterior ya está quieta.
- **Material real.** El cristal refracta, tiene aberración cromática y fresnel, y proyecta su sombra y su cáustica sobre la porcelana. La tinta pierde el reflejo al aplanarse.
- **Silencio de color.** La hoja es neutra y solo el acento lleva el color de la marca.

## Cómo adaptarlo a otro logo

1. **El logo en su caja.** Píntalo con `dibuja(ctx)` en las unidades de su viewBox, en tinta y sin el acento. Ajusta `escala` para que mida unos 400-720 px de ancho. Un icono macizo va más pequeño que un trazo fino.
2. **El eje.** Es el camino que haría una pluma al dibujarlo, en SVG y con las mismas unidades. Para una letra, su esqueleto. Para un icono macizo, una n gruesa que lo barra entero. Si puede, empieza abajo a la izquierda.
3. **El grosor.** Debe tapar el logo alrededor del eje. Lo que quede fuera aparece igual cuando la gota termina, pero se nota el salto.
4. **El acento.** Es la pieza de color donde cae la gota. Su caja (`w`, `h`) es la elipse en la que se convierte la gota antes de que aparezca el dibujo exacto. Cuanto más se parezca el acento a una elipse, menos se nota el cambio: un punto o una tilde son ideales. Si el logo no tiene acento, separa la pieza más pequeña y redonda.
5. **Los textos.**
   - **Lema:** corto, con la última palabra en serif cursiva («Dale forma.», «Para streamers.»).
   - **Marca:** el nombre tal cual.
   - **Tipografía:** por defecto Geist e Instrument Serif. Cámbialas por las de la marca solo si el cliente lo pide; la compostura manda.
6. **Prueba.** Saca fotogramas sueltos en 56, 86, 126, 141, 156 y 195, y la hoja de contacto. Comprueba que el trazo no deja huecos y que el lema cabe en 1080 px.

## Sonido y música

- **Efectos:** los del banco liquid glass (`lg-*.wav`), que suenan con `sonido="carpeta"`. Los volúmenes y desfases son los de Forma.
- **Música:** la del vídeo sigue sonando. Debe tener su último golpe en el fotograma 132 (la gota cae en el acento) y apagarse en los últimos 16 fotogramas.

## Fuera de 1080 × 1920

El módulo está fijado a vertical. En horizontal, cambia `W`, `H` y `CENTRO` en `tiempos.ts` y baja el lema y la marca (`1268` y `1690` en `capa.ts`) para que quepan en la nueva altura.
