# Solidez visual: que no parezca hecho por IA

Un vídeo puede tener buen ritmo y buen sonido y aun así «verse IA». Casi nunca es por la animación: es por **lo que se ve dentro**. Un juego dibujado con cuatro formas, una persona hecha de óvalos, una interfaz que es una caja con esquinas redondas o una explosión de plantilla delatan el vídeo aunque todo se mueva bien. Este archivo dice qué mirar y cómo arreglarlo con lo que hay a mano.

## Lo que dicen las fuentes

Las fuentes son de estudios y de herramientas que venden su producto, sin método publicado: úsalas como lista de comprobación, no como ley.

| Criterio | Regla | Fuente |
|---|---|---|
| Luz coherente | La luz del objeto coincide en dirección, dureza y temperatura con su entorno: consistente antes que dramática | dev.to, checklist de CGI que parece falso |
| Sombra de contacto | Sin sombra donde el objeto toca el suelo, flota | dev.to |
| Reflejos | Reflejan un entorno creíble; demasiado limpios o ausentes delatan | dev.to; Rotato: el reflejo recorre las curvas del móvil |
| Peso | Acelera y frena según su material: lo blando no se mueve como el metal | dev.to |
| Fidelidad del producto | Forma, color, acabados y pantalla fieles al producto real | dev.to |
| Sin cera ni parpadeo | Textura con microdetalle, nada que cambie de luz entre fotogramas, texto que no se deforma | Digital Synopsis, fallos del vídeo IA |
| Hardware sobre oscuro | Un entorno oscuro y con contraste hace que el dispositivo se lea como objeto | Rotato |
| Revelar | De la pantalla de frente a ver el dispositivo entero, y de vuelta | Rotato |

## Las cuatro cosas que delatan, y su arreglo

| Delata | Por qué | Arreglo |
|---|---|---|
| **Contenido dibujado** (un coche de formas, una persona de óvalos) | Nadie ha visto ese juego ni esa persona; el ojo lo nota en un fotograma | Contenido de verdad: material del usuario, o **renderizado en 3D** con modelos libres (abajo). Nunca una persona inventada |
| **Interfaz caja** | Una tarjeta con esquinas redondas no es una app | Una pieza de la interfaz de verdad, grande y sola (abajo). Solo si no hay app: densidad real, con barra de título, pestañas con contador, datos que cambian, iconos de trazo fino y sombra de dos capas |
| **Dispositivo plano** | Una tarjeta 9:16 no es un móvil | Móvil con marco de titanio, bisel, isla, botones y reflejo (`Telefono.tsx`, skill motion-3d), y cuando gira, el mismo móvil en 3D (`Telefono3D.tsx`) |
| **Efecto de plantilla** (anillo de choque, chispas en estrella) | Es el «explosivo» que se ve en cualquier pack gratuito | Lo que hace una lente: un reflejo anamórfico, una raya fina casi blanca con halo cálido y dos fantasmas, que se apaga en 6 fotogramas (`Destello.tsx` v2) |

## Una sola fuente de imagen

La regla que más consistencia da: **todo lo que enseña el producto sale del mismo material**. En «Pulso» la partida se renderiza una vez en 16:9, como la grabación del directo. Cada clip sale de ese archivo como lo sacaría el producto (recorte o juego en el centro, con sus plantillas) y se renderiza aparte a MP4. Ese MP4 es el que se ve dentro de los móviles 2D y en la pantalla del móvil 3D, así que el directo, los clips y los móviles enseñan las mismas imágenes.

```
Partida (16:9) → juego/partida.mp4 → ClipFinal n=0..4 → juego/clip-n.mp4 → móviles 2D y 3D
                                   → miniaturas de la app (fotogramas sueltos en JPG)
```

Para que el directo vaya a cámara lenta con la música sin escribir otra curva: `<Freeze frame={50 + P.tiempo(f)}><OffthreadVideo …/></Freeze>`.

## La interfaz de verdad, enseñada con elegancia

Tres vídeos del mismo producto, el 28 nov 2026, dejaron el orden claro:

- En «Pulso v5» la ventana tenía densidad de app pero era inventada: esquinas redondas, un botón píldora y espectadores. La app real es plana, con asas de 7 px. Una interfaz parecida sigue viéndose falsa a quien conoce el producto.
- En «Producto v1» salió la app real, su HTML y su CSS sin tocar, a pantalla completa. El usuario la vio **fea, poco elegante y poco intuitiva**.
- En «Pulso v6» la ventana real entera cabe en 824 px. Sus textos de 13 px quedan en 10: se lee la cifra grande y poco más.

**La regla: primero la elegancia, después la fidelidad.** La interfaz real es materia prima, no el plano. Lo que se enseña es una pieza de verdad, grande y sola. Una ventana entera, aunque sea la buena, no lo es.

### Cómo enseñarla (probado en «Producto v2»)

1. **Una pieza cada vez**: el directo, la pregunta, los clips, el selector. Se saca de la interfaz real y se enseña grande y sola.
2. **Un solo fondo claro** para todo el vídeo, con mucho aire. Nada de bloques de color a sangre.
3. **Una idea por plano** y un titular de dos líneas en minúscula. El color de la marca, solo en la segunda línea y en lo que se pulsa.
4. **Tarjetas** con esquina redonda, borde de 1 px casi invisible y sombra suave y cálida. En este estilo no hay giros 3D: el móvil 3D queda para cuando el encargo lo pide.
5. **Lo que se enseña informa**: contador de momentos, marcas sobre la línea de tiempo, porcentaje y destino de cada clip.
6. **La imagen del juego, a su tamaño**: renderizada a la resolución del plano, nunca una captura reescalada.
7. **Los mismos objetos siguen de un plano al siguiente**: los tres clips crecen, vuelven a la fila y reciben la marca de listo.

Coinciden blogs de productoras (advids.co, open-design.ai, moonb.io; consultados el 28 nov 2026): producto real con datos creíbles, un fondo claro único, 2D plano, texto de una línea y una sola promesa por vídeo. Son blogs que venden el servicio, sin método publicado: úsalos como lista, no como ley.

### Cómo sacar la pieza real

**Si el producto es web o Electron, usa su HTML y su CSS reales** dentro de la composición. Así no se redibuja nada:

1. El estado se pone fotograma a fotograma con una función `estado(root, f)` que hace lo mismo que el código de la app: textos, `hidden` y atributos `data-*`. Tiene que ser idempotente, porque Remotion pinta los fotogramas en cualquier orden. Los textos de estado salen del código de la app, no se inventan.
2. Anula `animation` y `transition` del CSS de la app y mueve esos parpadeos por fotograma, colgados de la música. Una transición de 240 ms son 7 fotogramas, y un latido de 1,4 s pasa a dos golpes.
3. **Nitidez**: pinta la app con `zoom: 2` y que la cámara reduzca a la mitad. Con `scale()` y giro 3D el texto sale blando.
4. **Cursor y cámara apuntan a controles reales.** La posición se mide con `offsetLeft` y `offsetTop` en el estado del fotograma anterior al clic. Si el estado cambia el alto de un panel justo en el clic, el cursor queda fuera del botón.
5. Para un vertical, la ventana alta (por ejemplo 1180 × 1640): la app se reordena sola y cabe sin trucos.

**Si solo hay una maqueta**, cópiala de su CSS: tokens, medidas, textos y estados. Si está en el PC del usuario, pide acceso a la carpeta, y no la rehagas de una captura si hay código. Dibújala en unidades de la app (en «Pulso v6», 1030 × 910) con los valores tal cual. Exporta las coordenadas del botón que pulsa el cursor y del elemento del que sale el match cut.

**En los dos casos:**

- **Los estados de la app son las escenas.** En «Pulso v6» la calma es «En directo», el clic es «Parar directo» y la subida es «Sacando clips». No inventes pasos, botones, pestañas ni cifras que la app no tiene, y no cambies su paleta.
- **Encima se puede añadir** una entrada escalonada (10 fotogramas, 3 de separación) y elementos que aparecen en corcheas.
- **El puntero**: unas dos veces su tamaño real, derecho al llegar, con el hover del botón antes del clic y el botón hundido 2 fotogramas.
- **El match cut sale de un elemento real.** En «Pulso v6» el primer esqueleto 9:16 de la rejilla se convierte en el móvil.
- **Lo que un anuncio no lleva**: logos de otras marcas (sus nombres van en texto) y datos personales. Los datos de ejemplo llevan el sello «Ejemplo».

**Los clips, como los saca el producto.** Si el producto define su salida, el clip del vídeo la copia: recorte, plantillas de portada y banner, marca de agua en su sitio y subtítulos del plan que se anuncia. En «Pulso v6» cada clip sale de la grabación 16:9 del directo, con el logo que pone OBS arriba a la derecha. El recorte vertical lo deja fuera y lleva el suyo arriba a la izquierda, al 6 % y al 15 %. Un clip estilizado a mano (subtítulos amarillos palabra a palabra, barra de progreso) no es lo que el usuario va a recibir.

## Juego o escena 3D con modelos libres

- **Modelos:** los kits de Kenney (kenney.nl) son CC0 y tienen coches, pistas, ciudades, muebles y personajes. Si el CDN está bloqueado desde la nube, hay copias en repositorios públicos de GitHub que se pueden clonar (en «Pulso v5»: `kidscancode/3d_car_sphere`). Apúntalo en `LICENCIAS.md`.
- **Luz:** HDRI de Poly Haven (CC0) con el paquete npm `@pmndrs/assets`, que se instala sin descargar nada aparte. El HDRI da la luz y los reflejos; el cielo va aparte (un degradado), porque un HDRI pequeño de fondo se ve borroso.
- **Lo que lo hace parecer un juego y no una maqueta:** pintura con laca (`MeshPhysicalMaterial`, `clearcoat: 1`, color saturado), tone mapping ACES con exposición 0,9, sol bajo de lado con sombras que siguen al coche, niebla del color del horizonte, sombra de contacto bajo cada coche, cámara de persecución con retraso y un fov que se abre con la velocidad, y un HUD con su propio color (no el de la marca, para que no compita).
- **Carrera determinista:** cada coche es una distancia `s(f)` sobre una spline cerrada; el jugador frena en las curvas, los rivales van al 92 % y pierden ritmo cuando los pasan, y los adelantamientos caen en fotogramas elegidos. El código está en `assets/codigo/partida/`.
- Los modelos de Kenney traen el origen en una esquina: céntralos con su caja antes de colocarlos.

## El móvil 2D y el 3D, iguales

- **2D (`Telefono.tsx`):** todas las medidas salen de la anchura de la pantalla: marco 2,8 %, bisel 3,4 %, radio de pantalla 13 %, isla 34 × 10 %. El marco es un degradado cónico (luz y sombra del metal), el filo interior una línea de 1 px y el reflejo del cristal se desliza con el giro.
- **3D (`Telefono3D.tsx`, skill motion-3d):** el mismo contorno extruido con bisel (el canto de titanio pulido), cristal negro delante, la pantalla con el clip como textura, isla, botones y trasera esmerilada con cámaras. HDRI de estudio para los reflejos.
- **Relevo invisible:** cámara con fov 18° a `H / 2 / tan(9°)`, así 1 unidad = 1 px en el plano del móvil. En giro 0 el 3D cae encima del 2D, con la misma escala y el mismo giro en z; se cambia uno por otro en ese fotograma.
- **Cuándo girar:** cuando el plano se queda quieto. En «Pulso v5» el carril de clips se para en el empujón de cámara y el del centro gira −40° con un muelle lento, enseña el canto y vuelve a 0 antes de juntarse para el logo.
- **Textura de vídeo en 3D:** `useOffthreadVideoTexture` llega después del render del fotograma. Si la malla se crea sin textura, el material no se recompila y la pantalla sale blanca o negra. Crea la malla cuando ya hay textura y retén la captura con `delayRender` hasta repintar el lienzo con `advance()` (código en `Telefono3D.tsx`).

## Enfoque «historia»: el resultado primero, la interfaz solo lo justo

Probado en «La historia» (28 nov 2026): el mismo producto contado desde quien lo usa, no desde la app. Sirve cuando la interfaz ya tiene su vídeo o cuando el público no conoce el producto.

| Momento | Qué se ve | Regla |
|---|---|---|
| Gancho (0-1,5 s) | El contenido del usuario **a pantalla completa**, con el rótulo ya puesto en el fotograma 0 y la segunda línea en el primer golpe | El primer fotograma es material real renderizado, no un fondo con texto. El rótulo va sobre la zona limpia de la imagen (aquí, el cielo), no encima de la acción |
| Problema | Ese mismo plano **se encoge hasta ser una miniatura** dentro de una pared de miniaturas del mismo material, con el reloj y una barra de tiempo | El paso de «lo mío» a «lo que nadie va a ver» es un solo gesto de cámara: el objeto no cambia, cambia la escala. Se corta en su punto más rápido y en un golpe |
| El producto | Una píldora con el logo, una frase y un contador, y los marcadores sobre la barra | La interfaz no necesita una ventana: basta con decir quién hace el trabajo y cuánto lleva. Densidad igualmente real (filo de luz, sombra de dos capas, progreso) |
| Resultado | Match cut de la miniatura a la pantalla del móvil; móvil 2D → giro 3D → abanico | El objeto del problema es el mismo que el del resultado |

Recetas que salieron de aquí:

- **Renderiza solo los fotogramas de 3D que se van a ver.** En la nube sin GPU, la partida sale a 1 fotograma por segundo a 540 × 960 y a 0,25 a 1080 × 1920. Reparto: el gancho a resolución completa (55 fotogramas), los clips desde una partida a media resolución (solo el tramo que usan los móviles) y las miniaturas como secuencia de imágenes a un cuarto (`--sequence --every-nth-frame=25 --scale=0.25`). Total: unos 8 minutos en lugar de 50.
- **Desenfoque de movimiento direccional de verdad** para un carril que corre: un filtro SVG con `feGaussianBlur stdDeviation="N 0"` (N ≈ 0,4 × px por fotograma, con tope 70) aplicado a la fila. El `blur()` de CSS desenfoca también en vertical y emborrona los bordes de las miniaturas.
- **Un carril que salta de momento en momento** necesita al menos 3 fotogramas quieto entre saltos para que se lea la miniatura marcada: salto de 5 fotogramas que pasa por su punto más rápido en el golpe, no de 7.
- **El fondo sale del mismo material**: un fotograma de la partida a 270 × 480, desenfocado y bajado de saturación con ffmpeg una sola vez, en vez de un `blur()` grande en cada fotograma.
- **Cuando el juego saca su propio rótulo** (aquí «¡Victoria!»), los subtítulos del clip se retiran antes (`fin` en `DatosClip`): dos textos encima delatan que el clip es un montaje.
- **La zona segura es para lo que se lee, no para lo que se ve**: los móviles y las filas de miniaturas pueden pasar de y = 1248; si todo se queda dentro, el tercio de abajo queda muerto.

## Revisión

1. ¿Hay algo dibujado que represente algo real (un juego, una persona, una foto)? Cámbialo por material real o renderizado.
2. ¿La interfaz es la de verdad (su HTML o su CSS, sus estados y sus textos), y se enseña una pieza cada vez, grande y sola? Si no hay app, ¿tiene la densidad de una real?
3. ¿El dispositivo tiene canto, bisel, reflejo y sombra de contacto?
4. ¿Algún efecto se reconoce de un pack de plantillas?
5. ¿Lo que se ve en el directo, en los clips y en el móvil es el mismo material, y los clips son los que saca el producto?
6. ¿Los datos de ejemplo llevan su sello «Ejemplo» (innegociable 1)?
