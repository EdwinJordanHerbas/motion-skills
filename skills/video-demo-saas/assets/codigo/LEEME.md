# Plantilla «Tu marca»

Un vídeo demo vertical completo, sin voz, de 988 fotogramas a 30 fps (32,9 s), en un solo plano continuo:

1. **Chat.** Un cliente escribe su mensaje con un archivo adjunto y llega la respuesta.
2. **Marca.** Una barra del color de acento corta la respuesta y se convierte en el icono de la marca.
3. **Portátil.** Llega cerrado, abre la tapa y enseña un panel con cinco pasos y un sello.
4. **Editor.** Una línea de tiempo se recorre y se corta en tres piezas.
5. **Móviles.** Las tres piezas saltan a tres móviles. El del centro se inclina, su feed se acelera, gira y suelta un halo de monedas.
6. **Revisión, informe y formulario.** Tres tarjetas: dos aprobados y un rechazo, un informe con su columna destacada y un formulario que se rellena y se envía.
7. **Cierre.** Vuelve la marca con su lema.

Como en una plantilla de After Effects, no hace falta tocar la animación: **todo lo que cambia de un vídeo a otro está en `ajustes.ts`**. Ahí van el nombre, el lema, el color de acento, la tipografía, los textos de cada escena, el símbolo de las monedas, las capturas para las pantallas y el sonido. La duración es fija, así que un texto más largo no descuadra nada (el tecleo se ajusta a su hueco). Lo que sí puede pasar es que no quepa: respeta los máximos que indica cada campo y revisa con fotogramas sueltos.

## Cómo usarla

1. Copia esta carpeta entera a tu proyecto, por ejemplo a `src/plantilla/`. Los archivos se importan entre sí con rutas relativas.
2. Instala lo que usa: `npm i three @remotion/fonts` y `npm i -D @types/three`. Se ha probado con Remotion 4.0.541 y three 0.181.
3. En `remotion.config.ts`, añade `Config.setChromiumOpenGlRenderer('angle');`. Sin eso, el 3D puede salir negro al renderizar.
4. Regístrala en `src/Root.tsx`:

   ```tsx
   import {defaultProps} from './plantilla/kit-plantilla';
   import {FRAMES, Plantilla} from './plantilla/Plantilla';

   <Composition id="Plantilla" component={Plantilla} durationInFrames={FRAMES} fps={30} width={1080} height={1920} defaultProps={defaultProps} />
   ```

5. Rellena `ajustes.ts` y mira el resultado con `npx remotion studio`. Para revisar, pon la prop `zonas` a `true`: se pinta en rojo lo que tapa la interfaz de la red.

## Los huecos de las pantallas

Cada pantalla trae una interfaz de muestra hecha en código. Para enseñar tu producto, pon una captura en `ajustes.capturas`. Las rutas son relativas a `public/`.

| Hueco | Dónde se ve | Tamaño |
|---|---|---|
| `panel` | Portátil, primera pantalla | 916 × 576 |
| `editor` | Portátil, segunda pantalla (las tres piezas siguen saliendo de su línea de tiempo) | 916 × 576 |
| `moviles[0..2]` | Los tres móviles | 304 × 674 |
| `feed` | El móvil inclinado. Se repite hacia abajo y se desplaza cada vez más rápido | 304 de ancho, tan alta como quieras |
| `resultado` | El móvil después del giro, con las monedas | 304 × 674 |

Sirven el doble de esos tamaños, para que se vean nítidas. Si prefieres una pantalla animada, sustituye el componente correspondiente de `Plantilla.tsx` (`Brief`, `Editor`, `PantallaMovil`, `Feed` o `PantallaPago`). Se pintan en DOM y se pegan a la pantalla 3D con `Mapped`.

## Sonido

La plantilla no tiene voz. La música y los efectos se activan en `ajustes.sonido`:

- **Efectos:** genéralos con tu clave de ElevenLabs, `uv run scripts/paquete_efectos.py assets/sonidos/receta.json public/<carpeta>`, y pon esa carpeta en `efectos`. Si prefieres tus propios sonidos, usa los mismos nombres (`pop.wav`, `slice.wav`…). Cada efecto ya está colocado en el fotograma de lo que lo produce (`CUES` en `Plantilla.tsx`).
- **Música:** `plan-musica.json` es el plan por tramos de esta plantilla para la música de ElevenLabs. Genera la música con `uv run scripts/elevenlabs.py musica plan-musica.json musica.mp3`, nivélala con `scripts/nivelar_musica.py` y pon el archivo en `musica`. Los tramos y el golpe final están en `timeline.json` (`music.sections` y `music.end`). La duración de la plantilla se comprueba contra `timeline.json` al cargar.

## Archivos

| Archivo | Qué es | Depende de |
|---|---|---|
| `Plantilla.tsx` | La composición: guion por constantes encadenadas, cámara anclada en la zona segura (`ZONA`, `AX`, `AY`, `G`), fondos que cambian de luz (`CAPAS`), `Rotulo` (texto junto a su objeto, con entradas `sube`, `detras` y `lado`), magia (`pum`, `Destello`), chat, vuelo de la respuesta, barra que corta (`Cuchilla`), portátil, móviles, `Feed`, `Insignias`, giro, halo de monedas (`HALO`, `Lluvia3D`), revisión, informe, formulario, cursor y sonido | todos los demás |
| `ajustes.ts` | Lo que se rellena: marca, color, tipografía, cuentas, textos, moneda, capturas y sonido | — |
| `kit-plantilla.tsx` | Colores `C`, tipografías `TEXTO` y `MONO`, curvas `E`, `p()`, `mix()` y `alfa()` | `ajustes.ts`, `@remotion/fonts` |
| `mundo3d.ts` | El mundo three.js: cámara 1:1 con la composición, portátil con tapa que se abre, móviles con trasera, `quadDe` y `quadPantalla` para proyectar pantallas, `area()` para saber si una pantalla mira a cámara, la clase `Dinero` (monedas en `InstancedMesh`, en su propio lienzo) y lienzos con margen (`MARGEN`, `setViewOffset`) | `three`, `three/examples/jsm` (RoomEnvironment, RoundedBoxGeometry), `geometry.ts`, `projection.tsx` |
| `projection.tsx` | `Mapped` y `toMatrix3d`: pega un `div` a un cuadrilátero con una homografía CSS | `three` (solo para `makeProjector`), `motion.ts` |
| `geometry.ts` | `roundedRect` (rectángulo redondeado como `THREE.Shape`), tubo y texturas | `three`, `motion.ts` |
| `motion.ts` | Curvas y poses de cámara que usan `projection.tsx` y `geometry.ts` | `remotion`, `three` |
| `timeline.json` | Duración, tramos de música y momentos clave de la plantilla | — |
| `plan-musica.json` | El plan por tramos para la música de ElevenLabs | — |
| `encuadre_portatil.py` | Simula la entrada del portátil y comprueba que cabe en el encuadre | numpy (`uv run`) |
| `recorte-movil.tsx` | `RecorteMovil`: recorta a una pantalla DOM la silueta del móvil 3D que pasa por delante. Envuelve la pantalla (`Mapped`) dentro de la misma `Camara` | `mundo3d.ts` (`aPantalla`, `matriz`, `MOVIL`), `three` |
| `sonido-inmersivo.tsx` | Extracto de la intro 3D de NeumorStudio, para leer y adaptar (no compila suelto): voz que aparta la música desde su primer sonido, efectos con desfase medido y en capas, aire que sigue a la cámara, ambiente cortado por el golpe, mezcla y guarda del golpe final. Ver `references/sonido.md`, «Sonido inmersivo» | las constantes del guion y la cámara de tu composición |
| `Telefono.tsx` | Móvil 2D de producto: marco de titanio (degradado cónico), bisel, isla, botones y reflejo que se desliza con el giro. Todas las medidas salen de la anchura de la pantalla (`marcoTelefono(w)`). Ver `references/solidez-visual.md` | nada |
| `Telefono3D.tsx` | El mismo móvil en 3D: contorno extruido con bisel, cristal, pantalla con textura de vídeo (`useOffthreadVideoTexture`, con el arreglo de captura), botones y cámaras. Cámara fov 18° con 1 unidad = 1 px para relevar al 2D sin que se note | `@remotion/three`, `@react-three/fiber`, `@pmndrs/assets` |
| `Destello.tsx` | Reflejo anamórfico de lente de 34 fotogramas para renderizar aparte en WebM con alfa | nada |
| `Historia.tsx` | Vídeo completo con el enfoque «historia»: gancho con el juego a pantalla completa, el plano que se encoge a una miniatura entre las horas de directo, carril con desenfoque direccional (filtro SVG), barra de tiempo con marcadores y match cut de la miniatura al móvil. Importa `marca.ts`, `pulso.ts`, `pulso.json`, `Telefono.tsx` y `Telefono3D.tsx` | `@remotion/three` (por `Telefono3D`) |
| `partida/` | Carrera 3D determinista (`pista.ts`), escena con modelos de Kenney y HDRI (`Partida.tsx`), HUD de juego (`Hud.tsx`) y el clip vertical tal como lo saca el producto, recortado de la grabación 16:9 con portada, banner, subtítulos y marca de agua (`ClipFinal.tsx`). Los modelos van en `public/juego/` (ver `references/solidez-visual.md`). `ClipFinal` importa `marca.ts` del proyecto solo para cargar las fuentes; las plantillas, posiciones y colores son las del producto anunciado: cámbialas por las de tu usuario | `@remotion/three`, `@react-three/fiber`, `@pmndrs/assets`, modelos CC0 |
| `pulso.ts` | `crearPulso()` lee el mapa de `scripts/pulso.py` y da funciones puras del fotograma: `energia`, `tiempo` (cámara lenta en la calma), `velocidad`, `latido`, `escalon`, `antes`, `golpeCerca` y `seccion`; más `estela()` (desenfoque de movimiento por muestras) y `cuantos()` (elementos según la energía). Ver `references/ritmo.md` | el JSON de `pulso.py` (`resolveJsonModule` en `tsconfig.json`) |

## Si cambias la historia

- Los momentos son constantes encadenadas al principio de `Plantilla.tsx` (`SEND`, `MARCA_AT`, `LAP_IN`, `GIRO = ASOMBRO + 8`…). Si cambias una, se mueve todo lo que va detrás, y también la duración: actualiza `timeline.json` y vuelve a hacer la música.
- La cámara (`CAM`), los fondos (`CAPAS`), los golpes de cámara (`KICKS`) y los efectos (`CUES`) cuelgan de esas constantes.
- Las posiciones de los rótulos están en `Rotulos`, al final del archivo, y todas caen dentro de la zona segura. Si mueves uno, compruébalo con `zonas: true` y con `scripts/zonas.py`.
- Lee `references/estructura.md` antes de cambiar los actos y `references/atencion-ojo.md` antes de mover rótulos.

## Kits de estilo premium y de elementos UI

Para presentaciones, intros, anuncios propios y vídeos que enseñan interfaces. No forman parte de la plantilla: se copian aparte, por ejemplo a `src/<proyecto>/`.

| Archivo | Qué es | Depende de |
|---|---|---|
| `estilo.tsx` | Kit del estilo de `references/estilo-premium.md`: `Foto` (a sangre, foco, escala, desenfoque, llave), `Aura` (fondo pastel de nubes desenfocadas), `LlaveCielo` (nubes sin el azul), `radioRevela` y `Semitono` (transiciones), `enfoque` (entrada con foco), `degradado` y `rampa` (palabra en azul → violeta con brillo), `Resalte` (caja azul detrás de una palabra), `Pastilla` (rótulo de cristal) y `Planeta` (arco azul del cierre). Carga Geist e Instrument Serif Italic | `remotion` y `@remotion/fonts`. Las fuentes van en `public/fonts/`: `Geist-variable.woff2` ([vercel/geist-font](https://github.com/vercel/geist-font)) e `InstrumentSerif-Italic.ttf` ([google/fonts](https://github.com/google/fonts/tree/main/ofl/instrumentserif)), las dos con licencia OFL. Las fotos, en `public/<proyecto>/fondos/` |
| `ui.tsx` | Kit de elementos UI de `references/elementos-ui.md`. Controles: `Interruptor`, `Deslizador`, `DeslizadorGrueso`, `Segmentado`, `BotonEstado`, `Franjas`, `Casilla`. Entrada: `Paleta` y `Codigo`. Superposiciones: `Notificacion`, `Pila` e `Isla`. Navegación: `BarraPestanas`. Datos: `Contador` (odómetro), `Barras`, `Linea`, `Anillos`, `Calendario` y `Avatares`. Efectos: `BordeHaz`, `brilloTexto` y `Confeti`. Guías: `Toque` y `Marco`. Base: `vidrio`, `Icono`, `Insignia`, `Sello` y `Logo` (cámbialo por el tuyo). Cada componente es una función pura de su progreso | `remotion`; `estilo.tsx` (fuentes) |
| `Interfaces.tsx` | Vídeo de ejemplo del kit, «Interfaces que se sienten» (23 s): cinco negocios con su foto y su color, guion por golpes de música, toque conductor, marcos con el nombre, revelados desde lo que se toca y cierre en bento que se inclina como un suelo. Acepta `cuadro` (el fotograma que pinta) y `sinSonido`, para meterlo dentro de otro vídeo (en un móvil) y decidir desde fuera qué fotograma enseña. Para leer y adaptar: las fotos, la música y los efectos los pones tú | `ui.tsx`, `estilo.tsx`; fotos en `public/ui/fondos/` (los ids de Unsplash van en el código), música en `public/ui/musica.wav` (golpe en f600) y efectos de la receta en `public/ui/sfx/` |
