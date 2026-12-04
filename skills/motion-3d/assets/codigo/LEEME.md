# Piezas de código 3D

Se copian a tu proyecto de Remotion y se importan con rutas relativas. `PlanoBlender.tsx` compone los planos que renderiza `scripts/blender_plano.py`; el resto es three.js dentro de Remotion.

| Archivo | Qué es | Depende de |
|---|---|---|
| `PlanoBlender.tsx` | `Plano`, `Capa`, `Grano`, `Polvo`, `Trama` y `Bandas`: el acabado que une los planos renderizados en Blender (secuencia de PNG por plano). Ver `references/blender-remotion.md` | `remotion` |
| `mundo3d.ts` | El mundo three.js: cámara 1:1 con la composición, portátil con tapa que se abre, móviles con trasera, `quadDe` y `quadPantalla` para proyectar pantallas, `area()` para saber si una pantalla mira a cámara, la clase `Dinero` (monedas en `InstancedMesh`, en su propio lienzo) y lienzos con margen (`MARGEN`, `setViewOffset`) | `three`, `three/examples/jsm` (RoomEnvironment, RoundedBoxGeometry), `geometry.ts`, `projection.tsx` |
| `projection.tsx` | `Mapped` y `toMatrix3d`: pega un `div` a un cuadrilátero con una homografía CSS | `three` (solo para `makeProjector`), `motion.ts` |
| `geometry.ts` | `roundedRect` (rectángulo redondeado como `THREE.Shape`), tubo y texturas | `three`, `motion.ts` |
| `motion.ts` | Curvas y poses de cámara que usan `projection.tsx` y `geometry.ts` | `remotion`, `three` |
| `encuadre_portatil.py` | Simula la entrada del portátil y comprueba que cabe en el encuadre | numpy (`uv run`) |
| `recorte-movil.tsx` | `RecorteMovil`: recorta a una pantalla DOM la silueta del móvil 3D que pasa por delante. Envuelve la pantalla (`Mapped`) dentro de la misma `Camara` | `mundo3d.ts` (`aPantalla`, `matriz`, `MOVIL`), `three` |
| `Telefono.tsx` | Móvil 2D de producto: marco de titanio (degradado cónico), bisel, isla, botones y reflejo que se desliza con el giro. Todas las medidas salen de la anchura de la pantalla (`marcoTelefono(w)`). Ver `references/criterio/solidez-visual.md` de motion-direccion | nada |
| `Telefono3D.tsx` | El mismo móvil en 3D: contorno extruido con bisel, cristal, pantalla con textura de vídeo (`useOffthreadVideoTexture`, con el arreglo de captura), botones y cámaras. Cámara fov 18° con 1 unidad = 1 px para relevar al 2D sin que se note | `@remotion/three`, `@react-three/fiber`, `@pmndrs/assets` |
| `partida/` | Carrera 3D determinista (`pista.ts`), escena con modelos de Kenney y HDRI (`Partida.tsx`), HUD de juego (`Hud.tsx`) y el clip vertical tal como lo saca el producto, recortado de la grabación 16:9 con portada, banner, subtítulos y marca de agua (`ClipFinal.tsx`). Los modelos van en `public/juego/` (ver `references/criterio/solidez-visual.md` de motion-direccion). `ClipFinal` importa `marca.ts` del proyecto solo para cargar las fuentes; las plantillas, posiciones y colores son las del producto anunciado: cámbialas por las de tu usuario | `@remotion/three`, `@react-three/fiber`, `@pmndrs/assets`, modelos CC0 |

Instala lo que usan: `npm i three @remotion/three @react-three/fiber @pmndrs/assets` y `npm i -D @types/three`. En `remotion.config.ts`, `Config.setChromiumOpenGlRenderer('angle')`: sin eso, el 3D puede salir negro.
