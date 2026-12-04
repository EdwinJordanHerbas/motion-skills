# Cambios de motion-direccion

Hasta la 0.8.0 la skill se llamaba `video-demo-saas`.

## 0.9.0 · 4 dic 2026

La skill había crecido hasta 19 referencias, 24 scripts y unas 38.000 palabras en una sola carpeta, con el nombre y las reglas de cuando era una demo de SaaS vertical. Además había cuatro copias que no coincidían (la versión pública en 0.3.1, la 0.8.0 en una rama, interfaces-ui solo en local y la copia instalada). Esta versión las junta y separa la colección por oficio.

- **Nombre nuevo: `motion-direccion`.** Decide qué se cuenta y cómo: gancho, guion, criterio, ritmo, sonido, voz, revisión y formatos. Lo que se ve dentro lo construyen dos skills hermanas: **motion-3d** (Blender y three.js) e **interfaces-ui** (kit de interfaz). `metadata.usa` dice de cuáles tira cada una.
- **`SKILL.md` es un índice:** 15 innegociables, el flujo en 8 pasos y qué leer en cada uno. Descripción de 1.018 a menos de 700 caracteres. Las reglas que solo valen para un formato salen a su ficha.
- **`references/gusto.md`** (nuevo): lo que el usuario ha aprobado y rechazado, con fecha. Manda sobre las demás reglas de estilo.
- **`references/criterio.md`** (nuevo): un solo punto de entrada al criterio, las 9 reglas que más se olvidan y una revisión única de 8 preguntas. El detalle pasa a `references/criterio/` (atención, criterio profesional, solidez visual, cadenas de forma, transiciones y cierre de logo).
- **`references/formatos/`** (nuevo): fichas de reel vertical, horizontal 16:9, bucle para pantalla de escaparate y réplica de una referencia, con lo que cambia en cada una.
- **Galería propia** (`references/galeria.md`, `scripts/galeria.py`): sonidos, música, modelos, HDRI, clips e imágenes que ya funcionaron, con licencia, etiquetas, prompt y en qué vídeo se usaron. Vive fuera del repositorio (`MOTION_GALERIA`). Antes de generar se busca; después de cada vídeo se registra lo nuevo.
- **`references/nutrir.md`** (nuevo): el último paso de cada vídeo. Qué va dónde (gusto, galería, lección, referencia, formato, código) y cómo se mantiene una sola copia de cada skill.
- **`herramientas/comprobar.py`** en la raíz del repositorio: enlaces rotos, archivos repetidos entre skills, versiones que no coinciden y un `SKILL.md` que engorda. Corre en cada PR.
- **La plantilla «Tu marca» pasa a `assets/ejemplos/tu-marca/`** como histórica, junto a `historia/` y `estudios/`. Ya no es el punto de partida.
- Salen a **motion-3d**: `blender-remotion.md`, `imagen-3d.md`, `blender_plano.py`, `PlanoBlender.tsx`, los móviles, `mundo3d.ts` y sus piezas, y `partida/`.
- Salen a **interfaces-ui** (sin copia aquí): `elementos-ui.md`, `estilo-premium.md`, `movimiento-medido.md`, `ui.tsx`, `estilo.tsx` e `Interfaces.tsx`.
- `scripts/LEEME.md` (nuevo) con lo que hace cada script.
- Entran en el repositorio las lecciones que solo estaban en local: bucle para escaparate (2 dic) y las de interfaces-ui.

## 0.8.0 · 29 nov 2026

Las réplicas hechas con CSS 3D se veían dibujadas: sin textura, sin composición y con fondos que eran manchas. Se rehízo un motion graphic 3D entero con Blender manejado por scripts y compuesto en Remotion, y después una réplica plano a plano comparada con el original.

- **`references/blender-remotion.md`** (nuevo): qué hace Blender y qué hace Remotion, los siete pasos, las medidas de luz, desenfoque y cristal, los tiempos de render y los fallos ya vistos.
- **`scripts/blender_plano.py`** (nuevo): utilidades (materiales, cajas con bisel, texto, curvas, luces, cámara que mira y enfoca, portátil, cursor) y un plano de ejemplo. Una imagen por fotograma, con las mismas curvas que en Remotion.
- **`assets/codigo/PlanoBlender.tsx`** (nuevo): `Plano`, `Capa`, `Grano`, `Polvo`, `Trama` y `Bandas`, el acabado que une los planos.
- **Regla 15 «Los objetos protagonistas se renderizan, no se dibujan».**
- **Segunda prueba el mismo día** (anuncio de una app con móvil 3D sobre fondos de color): `blender_plano.py` gana `movil`, `cambia`, `carta`, `redondo` y `mat_tex`, y la referencia, la sección «Vídeo plano con un móvil 3D»: todo con transparencia, cámara fija, texturas solo con emisión y acabado limpio.
- **Imágenes generadas** para lo que no se modela (personas, ilustraciones, objetos): sección nueva en `blender-remotion.md` con la comprobación de coste, la lista en un solo mensaje, el fondo con el color exacto de la composición y dónde entra cada imagen.
- **Inmersión** (segunda pasada de la primera réplica, con la lista de fallos del mantenedor): tabla nueva en `blender-remotion.md` con el detalle del objeto protagonista, el papel que se arruga, el foco con prioridades, lo que nace de la pantalla, el efecto imán, el polvo luminoso y los objetos de relleno bien hechos.

## 0.7.0 · 29 nov 2026

Los motion graphics de Clipemos se sentían «cada dos por tres, pum»: cosas que aparecían sin causa, transiciones pobres y curvas blandas. Se analizaron fotograma a fotograma cuatro motion graphics profesionales de producto, se midieron sus curvas y se rehicieron sus movimientos con formas neutras.

- **`references/cadenas-de-forma.md`** (nuevo): seis técnicas medidas. Hilo guía con cámara que se posa antes que el punto, máscara que crece en dos tiempos (expo-out 18 f, pausa, ease-in 5 f a pantalla), cadena barra → píldora → círculo → check → confeti → tarjeta → carrusel → interfaz en 3D, paleta por cortinilla, muro → niebla → icono → marco y un solo corte seco en el clímax.
- **Regla 13 «Nada aparece sin causa»**: la cadena «nace de → se convierte en → muere en» de cada objeto antes de animar; entradas a máxima velocidad desde el primer fotograma.
- **`scripts/curva.py`** (nuevo): área, luminancia y movimiento por fotograma de una referencia, para saber dónde cae el pico de velocidad y elegir la curva.
- **`assets/codigo/Estudios.tsx`** (nuevo): los cuatro estudios en una composición de 16 s.
- Entran en el repo `references/movimiento-medido.md` y `references/cierre-logo.md`, que solo estaban en la copia instalada.

## 0.6.1 · 28 nov 2026

Dos vídeos más del mismo producto: «La historia» y «Producto». En «La historia» (13 s, vertical) se cuenta el problema y el resultado de quien lo usa, y la interfaz aparece solo lo justo. En «Producto» se usó la app real y salió un criterio nuevo.

- **Primero la elegancia, después la fidelidad** (`solidez-visual.md`, «La interfaz de verdad, enseñada con elegancia»). La app real a pantalla completa, con su HTML y su CSS sin tocar, se vio fea, poco elegante y poco intuitiva. La interfaz real es materia prima: se enseña una pieza cada vez, grande y sola, sobre un solo fondo claro, con una idea por plano y los mismos objetos de un plano al siguiente.
- **Cómo meter la app real** si es web o Electron:
  - su HTML y su CSS dentro de la composición, con una función de estado idempotente por fotograma;
  - sus animaciones CSS anuladas y movidas por fotograma;
  - `zoom: 2` para que el texto salga nítido;
  - el cursor apuntando a la posición medida del control en el fotograma anterior al clic.
- **`references/solidez-visual.md`, «Enfoque historia»**: gancho con el contenido real a pantalla completa, el plano que se encoge hasta ser una miniatura dentro de las horas de directo, una píldora en lugar de una ventana y match cut de la miniatura al móvil.
- **`assets/codigo/Historia.tsx`**: la composición entera, con el carril de miniaturas (desenfoque direccional con filtro SVG), la barra de tiempo con marcadores y el sonido en capas.
- Reparto del render 3D sin GPU: gancho a resolución completa, clips a media y miniaturas a un cuarto.
- `ClipFinal`: `fin` para retirar los subtítulos cuando el juego saca su propio rótulo.

## 0.6.0 · 28 nov 2026

Solidez visual: el vídeo de prueba «Pulso» se veía «muy IA» por lo que había dentro (un juego dibujado con formas, una persona hecha de óvalos, tarjetas en lugar de móviles y una explosión de plantilla), no por cómo se movía. Probado en «Pulso v5» y «Pulso v6».

- **`references/solidez-visual.md`**: las cuatro cosas que delatan un vídeo hecho por IA y su arreglo, criterios de fuentes (luz coherente, sombra de contacto, reflejos, peso, fidelidad) y una revisión de 6 preguntas.
- **Juego renderizado en 3D** (`assets/codigo/partida/`): carrera determinista con el Racing Kit de Kenney (CC0) y HDRI de Poly Haven (CC0) vía `@pmndrs/assets`: pista en spline con asfalto, pianos y meta, coches con laca, sol bajo con sombras, niebla, cámara de persecución y HUD de juego. Sustituye al coche dibujado en SVG.
- **Una sola fuente de imagen**: la partida se renderiza en 16:9, como la grabación del directo; cada clip sale de ese archivo, se renderiza aparte a MP4 (`ClipFinal`) y ese MP4 es el que se ve en los móviles 2D y en el 3D.
- **`Telefono.tsx` y `Telefono3D.tsx`**: el móvil en 2D con marco de titanio, bisel, isla y reflejo, y el mismo en 3D con canto extruido y cámaras; relevo invisible con una cámara de 1 unidad = 1 px. Incluye el arreglo de la textura de vídeo en 3D que salía blanca.
- **La interfaz de verdad** (`solidez-visual.md`): en la v6 la ventana se copia del CSS de la maqueta real, en sus unidades y escalada entera, y sus estados son las escenas (En directo, Parar, Sacando clips). El cursor pulsa el botón real y el match cut sale del primer esqueleto de la rejilla. La v5 tenía una ventana inventada con densidad de app, y seguía viéndose falsa.
- **Los clips, como los saca el producto** (`ClipFinal`): recorte vertical de la grabación 16:9, portada y banner con las plantillas del producto, subtítulos del plan anunciado y la marca de agua en su sitio. La partida lleva el logo del directo arriba a la derecha y el minimapa pasa abajo a la izquierda.
- **`Destello.tsx` v2**: reflejo anamórfico de lente (raya fina, halo y dos fantasmas) en lugar del anillo de choque y las 46 chispas. Se quitan los destellos pequeños de cada compás.
- Fuera la persona dibujada de la plantilla «cámara»: no se inventan personas.
- `scripts/sincronia.py` dice en qué fotogramas caen los saltos, para saber qué corte arreglar.


## 0.5.0 · 27 nov 2026

Lo aprendido al medir por qué las transiciones no se sentían profesionales, y probado con «Pulso», un vídeo vertical de 13 s hecho con esta versión.

- **Criterio profesional** (`references/criterio-profesional.md`): 18 reglas de escuelas y estudios pasadas a cifras y una revisión de 6 preguntas. Aplicadas en «Pulso v3»: match cut del botón al clip (llega a su máxima velocidad en el corte), fondos desaturados para que solo grite el naranja, empujón de cámara del 15 % en 10 fotogramas y etiquetas y sombras que llegan 3 fotogramas después de su tarjeta. Cortes en golpe 4 de 4. La v4 abre con la promesa: 25 fotogramas con el resultado y un barrido vertical a la calma (+0,50, 3 de 3).
- **Ritmo** (`references/ritmo.md`): la imagen colgada de la música. Dos spots hechos con la 0.4.0 daban una correlación movimiento-volumen de −0,22 y −0,15 (la imagen se movía más con la música tranquila que con la fuerte) y solo 3 de 10 cortes caían en un golpe. «Pulso» da +0,50 y 2 de 2.
- **`scripts/pulso.py`**: mapa de la música en fotogramas (golpes, compases, energía y secciones calma, subida, vacío, drop y groove). El drop es el mayor salto de graves desde el hueco anterior, no el primer golpe fuerte.
- **`assets/codigo/pulso.ts`**: `crearPulso()` con cámara lenta en la calma (`tiempo`), `latido`, `escalon` (moverse en el golpe y pararse), `antes` (anticipación), `cuantos` (más elementos con la energía) y `estela()` (desenfoque de movimiento por muestras, sin paquetes nuevos).
- **Golpes en capas** con `scripts/capas.py` (sub, ataque, cola e inverso de un solo efecto) y un ambiente que manda en la calma, se retira en el drop y se corta en el vacío. No faltaba poder sonar varios a la vez: faltaba que los momentos grandes sonaran en capas.
- **`scripts/masterizar.py`**: compresor de bus, limitador y loudnorm a dos pasadas. Las capas apilaban el pico en el drop (+0,1 dBFS con la mezcla a −20 LUFS); ahora −14 LUFS y −1 dBTP.
- **`scripts/sincronia.py`**: la prueba final, con gráfica. Con `--pulso` usa los golpes de la música sola.
- **Recursos con transparencia**: cómo fabricar un destello en WebM VP9 con alfa y montarlo con `<OffthreadVideo transparent>` y `screen`.
- **Cada elemento escucha a su instrumento**: `pulso.py` saca también graves, medios y agudos por fotograma, los ataques del bombo y de los platos y un espectro de 12 bandas; `pulso.ts` los da con `banda()`, `pega()` y `espectro()`. El fondo y los clips de la izquierda van con el bombo, el polvo y los de la derecha con los platos, la onda es el espectro real. En «Pulso v2», 3 de 3 saltos de imagen en un golpe o un bombo.
- **Recursos de calidad** (`references/recursos.md`): Pinterest y Dribbble solo como referencia; el recurso, con licencia de uso comercial (Unsplash o Pexels gratis, packs que compra el usuario o generado con permiso), apuntado en `LICENCIAS.md`, llevado a la paleta y montado en planos con paralaje, foco en el golpe y brillo con el bombo. Chrome bloquea la segunda descarga seguida desde una misma página: se baja una a una.
- **El pico visual en el golpe**: un barrido que tarda 12 fotogramas tiene su mayor cambio 2 después de empezar; se adelanta igual que el desfase de un efecto.

## 0.4.0 · 17 nov 2026

Lo aprendido con dos vídeos propios hechos con la skill: una presentación personal en vertical y un muestrario de interfaces.

- **Estilo premium** (`references/estilo-premium.md` y `assets/codigo/estilo.tsx`) para presentaciones, intros y anuncios propios. Fondos de foto y un aura pastel en lugar de degradados planos, con cuatro fotos de Unsplash ya catalogadas. Tipografía en tres pisos: antetítulo gris, palabra gigante en degradado y cursiva serif. Entradas con foco, pastillas de cristal pegadas a su objeto, transición en semitono y cierre con planeta. En las demos de producto sigue mandando el innegociable 9, salvo que el cliente diga que sí.
- **Kit de elementos de interfaz** (`references/elementos-ui.md` y `assets/codigo/ui.tsx`): 24 elementos de shadcn/ui, Magic UI, Aceternity UI, Liquid Glass y Material 3 Expressive replicados en código, cada uno como función pura de su progreso. La guía dice cómo se mueve cada uno, cómo un solo toque conduce el vídeo y cómo un marco con el nombre presenta cada componente. `assets/codigo/Interfaces.tsx` es un vídeo de ejemplo completo con «Tu marca».
- **Analizar una referencia:** `scripts/referencia.py` saca hojas de contacto, cortes, tempo y nivel de un vídeo, y `scripts/fotogramas.py`, fotogramas sueltos grandes para ver la tipografía.
- **Medir antes de maquetar:** `scripts/anchos.py` da el ancho de un texto con la fuente real, para saber si cabe en los 823 px de la zona segura.
- **Capas que desaparecen un fotograma:** `scripts/parpadeo.py` las encuentra en el render completo, donde `huecos.py` no las ve. La revisión explica cómo rehacer solo ese tramo sin que cambie de color.

## 0.3.1 · 12 nov 2026

- **`informe.json` ya no se guarda junto a los efectos.** `paquete_efectos.py` lo dejaba en la carpeta de salida, que suele ser `public/` y va al repositorio, y el informe lleva rutas del ordenador. Ahora se guarda en la carpeta de la caché, o donde digas con `--informe`. El arreglo viene del [PR #2](https://github.com/EdwinJordanHerbas/motion-skills/pull/2).

## 0.3.0 · 12 nov 2026

Lo aprendido al hacer con la skill la intro 3D de NeumorStudio (33,6 s): un mundo 3D en un solo plano, con voz de marca.

- **Sonido inmersivo** (`references/sonido.md` y `assets/codigo/sonido-inmersivo.tsx`): cada objeto suena a su material, un aire en bucle sigue la velocidad de la cámara, el ambiente del «antes» se corta en seco con el golpe y los momentos grandes van en capas. Incluye cómo comparar los efectos con la música en una pista aparte. En la intro, los efectos iban 13 dB por debajo de la música.
- **14 efectos nuevos en la receta**, de objetos y ambiente: `aire`, `ambiente`, `riser`, `golpe`, `porcelana`, `toque`, `rodar`, `bisagra`, `contador`, `tinta`, `deslizar`, `succion`, `boton` y `vibra`. Son 41 en total. `paquete_efectos.py` admite fondos continuos (familia `bed`), pedidos en bucle y alargados con fundido cruzado.
- **Desfases medidos, no a ojo:** `scripts/desfases.py` da el pico de cada efecto. Con desfases a ojo, los barridos caían de 4 a 13 fotogramas tarde.
- **Picos por fotograma:** `scripts/picos.py` dice en qué fotograma se apila el sonido cuando el vídeo pasa de −1 dBTP.
- **Voz:** un tono por escena, la música se aparta desde el primer sonido de cada frase (no desde la primera palabra alineada), la voz manda en los tiempos al añadirla a un vídeo ya montado, y solo se rehacen las frases que cambian. `elevenlabs.py voz` acepta `--anterior` y `--siguiente`.
- **Marcas dichas en español:** `scripts/vocal_e.py` comprueba si la voz dice «Estudio» o «Studio» midiendo la «e», porque Whisper no lo distingue.
- **Móvil delante de una pantalla:** `assets/codigo/recorte-movil.tsx` recorta a la pantalla DOM la silueta del móvil 3D. `mundo3d.ts` exporta `aPantalla`.
- **Revisión:** cómo rehacer solo el audio sin volver a renderizar la imagen, siete fallos nuevos con su arreglo y cómo preparar el commit de un solo vídeo.

## 0.2.0 · 11 nov 2026

- El repositorio pasa a ser una colección de skills: `motion-skills`.
- Tres fallos más en la lista de revisión y la comprobación de que todo se lee con el vídeo a 380 px de ancho.

## 0.1.0 · 8 nov 2026

- Primera versión pública: la plantilla «Tu marca», el método, la receta de 27 efectos de interfaz y los scripts de medida.
