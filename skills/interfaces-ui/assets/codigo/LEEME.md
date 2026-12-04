# Kit de interfaces

Tres archivos que se copian juntos a tu proyecto, por ejemplo a `src/interfaces/`. Se importan entre sí con rutas relativas.

Los scripts de revisión que se citan (`anchos.py`, `zonas.py`) viven en la skill motion-direccion.

| Archivo | Qué es | Depende de |
|---|---|---|
| `ui.tsx` | Los 24 elementos de `references/elementos-ui.md`. Controles: `Interruptor`, `Deslizador`, `DeslizadorGrueso`, `Segmentado`, `BotonEstado`, `Franjas`, `Casilla`. Entrada: `Paleta` y `Codigo`. Superposiciones: `Notificacion`, `Pila` e `Isla`. Navegación: `BarraPestanas`. Datos: `Contador` (odómetro), `Barras`, `Linea`, `Anillos`, `Calendario` y `Avatares`. Efectos: `BordeHaz`, `brilloTexto` y `Confeti`. Guías: `Toque` y `Marco`. Base: `vidrio`, `Icono`, `Insignia`, `Sello` y `Logo` (cámbialo por el tuyo). Cada componente es una función pura de su progreso | `remotion`; `estilo.tsx` (fuentes) |
| `estilo.tsx` | El estilo de `references/estilo-premium.md`: `Foto` (a sangre, foco, escala, desenfoque, llave), `Aura` (fondo pastel de nubes desenfocadas), `LlaveCielo`, `radioRevela` y `Semitono` (transiciones), `enfoque` (entrada con foco), `degradado` y `rampa`, `Resalte`, `Pastilla` y `Planeta`. Carga Geist e Instrument Serif Italic | `remotion` y `@remotion/fonts` |
| `Interfaces.tsx` | El vídeo de ejemplo, «Interfaces que se sienten» (23 s): cinco negocios con su foto y su color, guion por golpes de música, toque conductor, marcos con el nombre, revelados desde lo que se toca y cierre en bento que se inclina como un suelo. Acepta `cuadro` (el fotograma que pinta) y `sinSonido`, para meterlo dentro de otro vídeo | `ui.tsx`, `estilo.tsx` y los archivos de `public/` de abajo |

## Cómo usarlo

1. Copia los tres archivos a `src/interfaces/`.
2. Instala lo que usa: `npm i @remotion/fonts`. Se ha probado con Remotion 4.0.541.
3. Pon las fuentes en `public/fonts/`, las dos con licencia OFL:
   - `Geist-variable.woff2`, de [vercel/geist-font](https://github.com/vercel/geist-font);
   - `InstrumentSerif-Italic.ttf`, de [google/fonts](https://github.com/google/fonts/tree/main/ofl/instrumentserif).
4. Pon las cinco fotos en `public/ui/fondos/` (`salon.jpg`, `musica.jpg`, `restaurante.jpg`, `pista.jpg`, `tienda.jpg`). Sus ids de Unsplash están en un comentario en `Interfaces.tsx`, junto a la constante `FONDO`. Se bajan de `https://images.unsplash.com/<photo-id>?h=2600&q=85&fm=jpg` (cómo encontrar el photo-id: `references/estilo-premium.md`).
5. Sonido (opcional): los efectos de `assets/sonidos/receta.json` en `public/ui/sfx/`, y una música en `public/ui/musica.wav` con su golpe en el fotograma 600. Sin ellos, renderiza con `sinSonido`.
6. Regístralo en `src/Root.tsx`:

   ```tsx
   import {FRAMES, Interfaces} from './interfaces/Interfaces';

   <Composition id="Interfaces" component={Interfaces} durationInFrames={FRAMES} fps={30} width={1080} height={1920} />
   ```

7. Míralo con `npx remotion studio`.

## Para un vídeo tuyo

- Los momentos son constantes encadenadas al principio de `Interfaces.tsx`. Si mueves una, se mueve todo lo que va detrás.
- Cambia `MARCA`, `COLOR` y los textos de las notificaciones, y `Logo` en `ui.tsx` por tu símbolo.
- Los marcos con el nombre están en `MARCOS`; los efectos, en `SFX` y en la lista de golpes.
- Antes de mover un texto, mide su ancho con `scripts/anchos.py` y compruébalo con `scripts/zonas.py`.
