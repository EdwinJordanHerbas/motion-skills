# Cambios de interfaces-ui

## 0.2.0 · 4 dic 2026

Reorganización de la colección en tres skills por oficio.

- **Entra en el repositorio público.** Hasta ahora solo existía en una rama local.
- **Sin copias:** el kit (`ui.tsx`, `estilo.tsx`, `Interfaces.tsx`), `elementos-ui.md`, `estilo-premium.md` y `movimiento-medido.md` salen de `video-demo-saas` y quedan solo aquí.
- **Los scripts genéricos viven en motion-direccion** (`medir.py`, `zonas.py`, `parpadeo.py`, `anchos.py`, `elevenlabs.py`, `paquete_efectos.py`…). Esta skill los cita desde allí (`metadata.usa`).
- Descripción más corta (menos de 700 caracteres) y cierre que remite a `nutrir.md`: lección, galería y gusto del usuario.

## 0.1.0 · 24 nov 2026

Primera versión pública. Junta en una skill propia lo aprendido en tres vídeos de interfaces:

- **El kit y el vídeo de ejemplo** (13 nov), del reel «Interfaces que se sienten»: 24 elementos en `ui.tsx`, el estilo premium en `estilo.tsx`, el vídeo completo en `Interfaces.tsx` y lo que funcionó y lo que no en `references/elementos-ui.md` (tamaño, toque conductor, un foco cada vez, nada que entre en bloque, cristal siempre sobre una foto).
- **Movimiento medido** (17 nov): las cifras de 22 animaciones de interfaz profesionales, medidas fotograma a fotograma con `scripts/referencia.py` (curvas, duraciones, escalonados, cámara y cifras que ruedan).
- **Cristal líquido** (23 nov): 17 efectos de sonido de vidrio y líquido (`assets/sonidos/receta-cristal.json`) con sus volúmenes, sus desfases medidos y cómo se cribaron los que chirriaban o retumbaban (`references/sonido.md`).
- **Revisión:** `parpadeo.py` encuentra las capas de cristal que desaparecen un solo fotograma con Chrome cargado, y `anchos.py` mide un texto con la fuente real antes de colocarlo.

- **Criterio visual** (24 nov): `references/criterio-visual.md`, tras un rechazo real de una pieza horizontal de cristal líquido (tipografía decorativa de fondo y gotas que destapaban texto). Tres preguntas por plano, jerarquía, contención, ritmo, tabla de antipatrones y cómo se hace el cristal líquido que refracta una foto detrás de controles reales. Pieza rehecha en `assets/codigo/Cristal.tsx`.

Hasta ahora el kit iba dentro de `video-demo-saas`. Sale a una skill aparte porque un vídeo de interfaces no es una demo de producto: no lleva dispositivos 3D ni plantilla, y tiene su propio método.
