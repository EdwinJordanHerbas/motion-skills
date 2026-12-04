# Movimiento medido: lo que separa lo profesional de lo básico

Sale de copiar idénticas, fotograma a fotograma, 22 animaciones de interfaz profesionales (noviembre de 2026) y medir cada movimiento contra el original. Complementa `elementos-ui.md`, que dice qué elementos usar y cómo se arma el vídeo, y `estilo-premium.md`, que da el estilo. Aquí van las cifras.

**Unidades.** Fotogramas a 60 fps (f). Las distancias salen de lienzos de 1600×1200. Para el vertical de 1080×1920, multiplica por ×0,675 si el objeto ocupa la misma proporción del ancho. `bezier(x1, y1, x2, y2)` es la curva de CSS. Una **pista** son claves medidas interpoladas con Hermite monótona.

## Las nueve reglas

1. **Nada entra en bloque.** Columnas, filas y piezas llevan su propio arranque: letras cada 0,85-1 f, palabras cada 1,8-4 f, filas cada 1,3-3,3 f, columnas cada 3,6-8,5 f, y tarjetas y dispositivos cada 5-7 f. Solo con separar las piezas de una recarga, la diferencia con el original bajó un 30 %.
2. **Las cosas cambian en su sitio en vez de fundirse.** Una pantalla que cae y tapa a la anterior, un panel que barre, una foto que se destapa o una cifra que rueda (ver abajo).
3. **Las entradas son largas y frenan; las salidas, cortas y aceleran.** Una salida dura entre la mitad y dos tercios de su entrada. Nunca uses la misma curva al revés.
4. **La cámara deriva en reposo y no rebota nunca.** Los rebotes medidos solo aparecen en objetos pequeños (×1,07-1,2).
5. **Los cambios de escala se esconden:** fuera de cuadro, en un corte que ya se mueve o en un pop del 1-5 %.
6. **Los detalles van por debajo del umbral consciente:**
   - el botón se hunde 4 f **antes** del clic;
   - las tarjetas se agrisan 7 f antes de despegar y saltan 18 px;
   - la columna que está bajo el cursor sube 5-6 px.
7. **Ondas y aros tenues** (blanco al ~10 %) que duran ~½ s; nada de destellos.
8. **El desenfoque, solo en lo que entra, sale o corre** (4-10 px). En perspectiva, se aplica en el plano del objeto, no en pantalla.
9. **Un foco en primer plano y micro-vida en el fondo**, en un ciclo que divida la duración: marquesinas, cifras vivas, flotación en coseno.

## Curvas

| Para qué | Curva | Duración |
|---|---|---|
| **Cámara** y objetos que viajan entre reposos | `bezier(0.65, 0, 0.35, 1)`; medida en seis piezas con 0.57-0.70, 0-0.07, 0.33-0.44 y 0.94-1 | 36-60 f (40-50 lo normal) |
| **Entradas** de texto, bloques, avisos y rodillos | frenada fuerte: `(0.2, 0.8, 0.2, 1)`, `(0.22, 1, 0.36, 1)`, `(0.16, 1, 0.3, 1)` o expo-out `1 − 2^(−10t)` | 20-50 f (~30) |
| **Llegadas largas** (un zum grande, una página nueva, la marca) | `(0.25, 1.08, 0.67, 0.98)`: a mitad de tiempo ya va el 92-98 %, sin pasarse | 43-90 f |
| **Salidas** | aceleran: `(0.719, 0, 0.923, 0.997)` | 10-31 f |
| **Ida y vuelta** entre dos puntos | simétrica: `(0.42, 0, 0.58, 1)` | 16-53 f |
| Cosas mecánicas: cintas, marquesinas, deriva | lineal | — |

En las entradas, la opacidad acaba entre el 40 y el 70 % del tiempo y el recorrido sigue frenando. Si opacidad y recorrido llevan la misma curva, se ve primero aparecer y luego moverse.

## Duraciones y ritmo

- **Arranque:** ~30 f quietos en el estado final, para que el primer fotograma valga de miniatura y el bucle cierre solo.
- **Final:** de 36 a 180 f quietos.
- **Encuadre:** cambia cada 2-3 s. Ningún reposo está vacío: siempre pasa algo dentro (un rodillo, un toque, una línea que se dibuja).
- **Encadenado:**
  - La cámara sale en el fotograma en que acaba lo anterior.
  - Lo siguiente arranca a mitad del viaje de la cámara, o ≤6 f después de que llegue.
  - El cursor llega antes que la cámara.
  - Las piezas hijas llegan tarde: el botón sube 18 px más que su panel.
- **Duraciones de referencia:**

| Qué | Medido |
|---|---|
| Píldora | 17-26 f |
| Onda de clic | 14-33 f |
| Contador de un cambio de estado | 22-30 f |
| Cifra protagonista | 47-108 f |
| Rodillo | 32-60 f |
| Aviso | entra en 21-36 f, se queda ~4 s y se va en ~20 f |

## Técnicas con sus cifras

**Cámara**
- **Pop al pulsar:** el plano se acerca ×1,014 (o ×1,048 si el clic es importante) en 14 f y vuelve en 16-18 f. Los laterales hacen contra-escala (×0,99) y se acercan 2-7 px. Úsalo solo en el clic que cambia de pantalla.
- **Deriva en reposo:** una escala lineal de hasta ~3 % por plano. En un reposo a escala 1, pon exactamente 1, o Chrome remuestrea la capa.
- **Interfaz en perspectiva:** `perspective(~2400px)` con rotateX 3-4°, rotateY de −5 a −10° y rotateZ ~0,5°. El fondo va en otra capa que se traslada ~0,4 de lo que se traslada la app. Más allá de esos ángulos, el texto deja de leerse.
- **Zum anclado** a un borde o a un punto, nunca al centro del cuadro; sin enseñar lo que hay fuera de la pantalla.

**Texto**
- **Revelado tras un borde:** sube 1 em desde una línea fija en 30 f con `(0.2, 0.8, 0.2, 1)`, con la opacidad en 4 f y un desenfoque de 5 → 0 en 12 f. Es para titulares y para el lema final.
- **Titular que se tumba:** cada palabra gira en rotateX con una perspectiva común (~700 px), hasta −64/−74°, baja ~56 px y se desenfoca ~10 px en su plano. Salen cada 1,8 f en 29 f y entran cada 3,6 f en 51 f.
- **Letras que giran** (marca de lujo, una sola vez): de −120° a 0 con θ0·(1 − p)³ en 8 f, una letra cada ~4 f.
- **Tecleo:** lo que escribe una persona va a 0,35-0,9 caracteres/f; lo que «genera» la app, a 3,6-4, con un carácter revuelto en la punta. El caret parpadea con un periodo de ~54 f.

**Transiciones sin fundido**
- **Pantalla que cae y tapa:** 20 f, con un pico de ~100 px/f y una frenada en 9 f. Arranca 3-4 f antes de lo que se ve.
- **Barrido de panel:** la caja nueva barre de abajo arriba en 5-6 f y la vieja se va hacia abajo en 6-7 f.
- **Golpe de rueda:** la página baja 740-1024 px en 40-50 f con `(0, 0, 0.58, 1)`. Lo de abajo empieza a entrar 16-28 f después de arrancar.
- **Salir acelerando, cambiar fuera de cuadro y entrar frenando:** escalonado de 6 f y entrada en ~88 f.
- **El objeto se vuelve el cargador:** la foto se estrecha hasta ser una línea de carga (radio = 185·(1 − h/499)), espera y se vuelve a abrir. No metas un spinner nuevo.
- **Foto que se destapa:** avanza el borde del marco y la foto se queda casi quieta, con paralaje dentro (0,13-0,32).
- **Carrusel:** cada tarjeta lleva su recorrido (573, 580 y 595 px) y los huecos se cierran (80 → 72 → 65).
- **Panel que barre la escena entera (ritmo de presentación):**
  - Cada ~3 s, el fondo de la escena nueva barre el cuadro (1598 px en 61 f) con `(0.498, −0.03, 0.183, 1)`. La escena vieja se aparta solo 374 px con la misma curva, como un paralaje de 0,23.
  - Los elementos de la nueva llegan cada uno con su retraso: 14,5-20 f tras el panel, y el móvil 7 f después.
  - Si los once cambios llevan la misma curva, el ritmo se vuelve reconocible.
- **Elemento compartido:**
  - Una tarjeta crece desde el botón pulsado hasta llenar la pantalla, con la misma curva en los cuatro lados, y el contenido aparece dentro.
  - Al revés, la tarjeta encoge hasta el círculo que la abrió, que se ilumina debajo.
- **Cambio de pestaña en cuatro tiempos:** clic; el contenido se apaga en ~10 f mientras la cabecera aguanta; sale la cámara; las columnas entran escalonadas 3,6-4,6 f, subiendo 17 px en 22 f.

**Microinteracciones**
- **Toque de móvil:** un disco gris al 65 % con aro y sombra suave. Entra con la curva de cámara en 33 f, pulsa de 26 a 21,5 px y vuelve en 15 f, suelta una onda blanca de 2 px (radio 28 + 2 px/f, 14 f) y se va.
- **Cursor:** tramos de ~30 f con `(0.17, 0.95, 0.33, 1)`. No escala con la cámara y desaparece (encoge en 12 f) cuando no hace nada.
- **Pulsación:** la flecha encoge al 84 % en 6 f. Onda de radio 8 → 36 en ~30 f, tenue.
- **Píldora que viaja:** 17-29 f, con un borde que va por detrás del otro.
- **Arrastrar:** la pieza sube 23 px y encoge a ~0,97 al cogerla, y a ~0,92 al soltarla. La columna de destino se tiñe del acento al 7 %.
- **Aviso:** baja 22 px al entrar en ~21 f y sube 14 px al irse en 20 f. Nunca sale por donde entró.

**Cifras y gráficas**
- **Contador:** `Math.round(fin·easeOutCubic(t))`. Si hay varias cifras, escalonadas 6 f. Alinea a la derecha la parte que cambia de ancho.
- **Rodillo por columna:** cada dígito es una tira que recorre 10 cifras en ~60 f con la curva de cámara, y las columnas arrancan cada 4,2 f. Los signos se quedan quietos.
- **Rodillo de lo que cambia:** solo ruedan los caracteres distintos, con 2,2 f entre uno y otro, en 36 f.
- **Contador atado a un gesto:** la cifra sube por umbrales de la posición del dedo, sin curva propia.
- **Línea que se dibuja por longitud de arco:** ~69 f, y arranca a mitad del viaje de la cámara. El relleno la sigue 19 f después.
- **Barras:** escalonadas cada 1,3-2,5 f, cada una con una salida en ~30 f.
- **Tooltip:** la guía horizontal se descubre desde el punto hacia los dos lados. La pastilla escala de 0,85 a 1 en 25 f y el tooltip llega 14 f después.

**Profundidad y textura**
- **Cristal:** desenfoque de 8-22 px, tinte por canal y borde blanco al 12 %, siempre con algo que se mueva detrás. La opacidad va en cada pieza: en el contenedor corta el `backdrop-filter`.
- **Desenfocar el contexto** (σ ~27 px en 17-23 f) para enfocar un control. No lo oscurezcas.
- **Desenfoque de movimiento:** media de 3-12 muestras dentro del fotograma, solo en lo que cruza deprisa.
- **Paralaje:** el titular a 0,8, las tarjetas a 0,9 y la foto a ~0,57.
- **Grano fijo:** `feTurbulence` fractalNoise (frecuencia ~0,8 × 0,32, 2 octavas y semilla fija) que se **suma** al degradado, más fuerte en los medios tonos (σ 3-4 niveles) y casi nulo en el negro. Viaja con su objeto y no centellea.
- **Fondos medidos,** nunca un color plano: un radial desde una esquina, un resplandor elíptico arriba o una rejilla tenue.

**Bucles**
- Empieza por el final: ~30 f quietos y después deshaz.
- **Deshacer hacia atrás:** durante el último viaje de cámara todo se desanda (las cifras descuentan, la lista vuelve) en vez de saltar al f0.
- Todos los relojes de fondo tienen un periodo que divide la duración.

## Trampas de Chrome y Remotion

- `left`, `top` y los fondos de caja se redondean al píxel. Coloca con `translate()` y dibuja las formas en SVG.
- `matrix3d` rasteriza la capa a su tamaño. Si un acercamiento pasa de ~1,3 px por unidad, maqueta a 2×.
- Un `div` dentro de un `<svg>` no se ve.
- Un `top` fraccionario en un SVG dentro de la cámara salta al escalar. El ajuste fino va con `translate` dentro del SVG.
- Mide el texto solo cuando las fuentes ya han cargado.
