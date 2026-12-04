# interfaces-ui

Un **kit de 24 elementos de interfaz animados** en Remotion y el método para hacer vídeos verticales (1080×1920) de interfaces que se sienten: controles que se estiran, se vuelven cristal y rebotan al tocarlos, sobre fotos reales, con un toque que conduce la historia y el nombre de cada componente en un marco.

Se usa junto a [`motion-direccion`](../motion-direccion/README.md), que tiene los scripts de medida, el sonido y la galería. Instalación y requisitos comunes: [README de la colección](../../README.md).

```bash
claude plugin install motion-direccion@edwinjordanherbas
claude plugin install interfaces-ui@edwinjordanherbas
```

## Qué trae

- **El kit** (`assets/codigo/ui.tsx`): interruptor, deslizadores, segmentado, botón con estados, casilla, paleta de comandos, código, notificaciones, pila, isla dinámica, barra de pestañas, contador odómetro, barras, línea, anillos, calendario, avatares, borde con haz, brillo de texto, confeti, el toque y el marco. Cada elemento es una función pura de su progreso: nada guarda estado.
- **El estilo** (`assets/codigo/estilo.tsx`): fotos a sangre, aura pastel, revelados en círculo y en semitono, tipografía en pareja (Geist e Instrument Serif Italic).
- **Un vídeo de ejemplo completo**, «Interfaces que se sienten» (23 s, `Interfaces.tsx`): cinco negocios con su foto y su color, un guion por golpes de música y un cierre en bento.
- **Cifras medidas** de 22 animaciones de interfaz profesionales: curvas, duraciones, escalonados, cámara y microinteracciones (`references/movimiento-medido.md`).
- **Sonido:** la receta de los 22 efectos del ejemplo y una tanda de 17 de cristal líquido, con volúmenes y desfases medidos. Se generan con tu cuenta de ElevenLabs.
- **Revisión:** zona segura, silencios, volumen, parpadeos de un fotograma y anchos de texto, con los scripts de motion-direccion.

Pídeselo a tu IA con la skill instalada: «hazme un reel que enseñe estas pantallas de mi app como interfaces que se sienten».

## Requisitos de esta skill

Además de los comunes:

- **`@remotion/fonts`** en tu proyecto, y las fuentes Geist e Instrument Serif Italic en `public/fonts/` (las dos OFL). Se ha probado con Remotion 4.0.541.
- **Fotos de fondo** de Unsplash (gratis). Los ids de las del ejemplo están en el código.

## Sonido: opcional

Los efectos no vienen como audio: los términos de ElevenLabs no permiten repartir lo generado. Vienen las recetas para generarlos con `ELEVENLABS_API_KEY` (`assets/sonidos/LEEME.md`). Sin clave, el vídeo se renderiza sin sonido o con tus propios efectos.

## Lecciones

Si haces un vídeo con la skill y algo falla y lo arreglas, compártelo como lección: [`lecciones/interfaces-ui/`](../../lecciones/interfaces-ui/LEEME.md).
