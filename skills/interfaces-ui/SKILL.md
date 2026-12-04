---
name: interfaces-ui
description: Kit y método para vídeos que enseñan interfaces que se sienten vivas, en Remotion. 24 elementos UI animados en código (interruptor, deslizador, isla, calendario, notificaciones, anillos, contador, gráficos, paleta de comandos…), cristal líquido sobre fotos reales, un toque que conduce la historia, cifras de movimiento medidas de 22 animaciones profesionales y sonido de cristal. Úsala cuando pidan un vídeo de una app o una UI, microinteracciones, un muestrario de componentes o cristal líquido, aunque no digan «Remotion».
license: Apache-2.0
compatibility: Proyecto Remotion 4 con @remotion/fonts, Node.js, uv (Python 3.10+) y ffmpeg. El sonido con ElevenLabs es opcional y necesita red y una clave propia. Solo se ha probado en Windows.
metadata:
  version: "0.2.0"
  usa: "motion-direccion"
---

# Interfaces que se sienten

Un vídeo de este tipo enseña **controles de interfaz que reaccionan al tocarlos**: se estiran, se vuelven cristal, rebotan y cambian de forma. Cada cambio de estado tiene una causa visible (un toque), cae en un golpe de música y lleva el nombre del componente en un marco, como en una herramienta de diseño. Se entiende sin sonido y no tiene ni un segundo de aire muerto.

Se usa junto a **motion-direccion**, que decide qué se cuenta, lleva el ritmo, guarda la galería de sonidos y tiene los scripts de medida que se citan aquí.

La referencia es el vídeo de ejemplo `assets/codigo/Interfaces.tsx` («Interfaces que se sienten», 23 s, 13 nov 2026): cinco negocios, cada uno con su foto y su color, un toque que pasa de un control al siguiente y un cierre en bento que se inclina como un suelo. Para un vídeo nuevo, parte de él y del kit `ui.tsx`.

Lee la referencia de cada paso solo cuando llegues a él:

| Paso | Lee |
|---|---|
| **Criterio visual**: qué se lee, qué se hace y qué efecto lo explica; antipatrones rechazados; cristal líquido bien hecho | `references/criterio-visual.md` |
| Qué elementos usar, cómo se ven en vertical, cómo se arma el vídeo y fallos ya vistos | `references/elementos-ui.md` |
| **Cifras del movimiento**: curvas, duraciones, escalonados, cámara, microinteracciones, cifras que ruedan | `references/movimiento-medido.md` |
| Fotos de fondo, tipografía en pareja, transiciones (semitono, círculo, recogida) y pastillas de cristal | `references/estilo-premium.md` |
| Efectos, volúmenes y desfases, tanda de cristal líquido y cómo generarlos | `references/sonido.md` |
| Render, medidas y lista de comprobación | `references/revision.md` |
| Cerrar: lección, galería y gusto del usuario (qué va dónde) | `nutrir.md` de motion-direccion y `assets/leccion.md` |

## Cómo se trabaja

1. **Pregunta lo que falta antes de construir:** qué producto o negocios se enseñan, su color, la duración (20-35 s), si hay música y si se pueden gastar créditos de ElevenLabs. Si el usuario no lo dice, propón tú y sigue.
2. **Guion por golpes de música.** Un cambio de estado por golpe (15 fotogramas a 120 BPM). Escribe los momentos como constantes encadenadas, como en `Interfaces.tsx`, para que mover uno mueva lo que va detrás.
3. **Monta con el kit.** Copia `ui.tsx` y `estilo.tsx` a tu proyecto (pasos en `assets/codigo/LEEME.md`). Cada componente recibe su progreso (0-1) y no guarda estado: todo sale del fotograma.
4. **Sonido** del paquete de la receta (`assets/sonidos/`). Cada efecto va en el fotograma de lo que lo produce, con su desfase medido.
5. **Revisa midiendo**, no a ojo: zona segura, silencios, parpadeos y anchos de texto (`references/revision.md`).

## Innegociables

1. **Grande.** El elemento ocupa del 70 al 80 % del ancho de la zona segura (600-800 px). Un control pequeño en un cuadro grande no se lee.
2. **Nada cambia solo.** Un toque llega, aprieta (se hunde 4 f antes) y suelta. El toque es el conductor: abre la escena siguiente, que se revela en círculo desde donde toca.
3. **Un foco cada vez.** El marco con el nombre entra cuando la escena está quieta. Nunca el marco y el toque a la vez, ni el texto y el control.
4. **Nada entra en bloque ni se funde.** Las piezas llevan su propio arranque escalonado y cambian en su sitio (cae, barre, se destapa, rueda). Las entradas son largas y frenan; las salidas, cortas y aceleran.
5. **Cristal sobre contenido real.** Siempre una foto detrás (Unsplash gratis, con su id en el código). Sobre un fondo liso, el cristal parece plástico gris.
6. **Datos de ejemplo con el sello «Ejemplo»**, sin precios y sin logotipos de otras marcas. `Logo` se cambia por el símbolo del usuario.
7. **Zona segura:** todo lo que se lee va en x 65-888, y 288-1248, y se lee con el vídeo a 380 px de ancho.
8. **Sin silencios muertos** ni efectos que chirríen: la música cubre todo y cada efecto pasa la criba.
9. **Criterio antes que efecto.** Cada plano responde a qué se lee, qué hace el usuario y qué efecto lo explica (`references/criterio-visual.md`). Sin tipografía decorativa de fondo ni texto destapado por lentes o gotas.
10. **Créditos con permiso.** Antes de generar con ElevenLabs, di cuánto audio se va a pedir y espera el sí del usuario. La caché evita pagar dos veces.

## Qué trae

| Carpeta | Qué |
|---|---|
| `assets/codigo/` | `ui.tsx` (24 elementos), `estilo.tsx` (fotos, aura, transiciones, tipografía) e `Interfaces.tsx` (vídeo de ejemplo) y `Cristal.tsx` (pieza horizontal de cristal líquido). Cómo instalarlos: `LEEME.md` |
| `assets/sonidos/` | `receta.json` (los 22 efectos del ejemplo) y `receta-cristal.json` (17 de cristal líquido, prefijo `lg-`). Los efectos no vienen como audio: se generan con tu clave |
| Scripts | Viven en la skill motion-direccion (`scripts/`): `paquete_efectos.py` y `elevenlabs.py` (generar), `cortar_teclas.py`, `medir.py`, `silencios.py`, `zonas.py`, `parpadeo.py`, `anchos.py`, `fotogramas.py` y `referencia.py` (revisar y analizar). Los sonidos generados se registran en la galería con `galeria.py` |
