# Criterio visual: que lo vea una persona, no una demo técnica

La técnica dice cómo se hace un efecto. Este archivo dice **cuándo no hacerlo**. Léelo antes de escribir la primera escena y vuelve a él al revisar los fotogramas. Viene de un rechazo real (lección `2026-11-24-gotas-que-refractan`): un vídeo correcto por dentro que se veía amateur.

## Las tres preguntas de cada plano

Antes de animar nada, escribe en un comentario, para cada plano:

1. **Qué se lee.** Una sola cosa: un titular, o un control con su nombre. Si hay dos, sobra una.
2. **Qué hace el usuario.** Una sola acción visible: tocar, arrastrar, cambiar de pestaña.
3. **Qué efecto explica esa acción.** El efecto existe para que la acción se entienda o se sienta. Si no responde a la pregunta 2, fuera.

## Jerarquía

- Tres pisos de texto como mucho: antetítulo pequeño (≈30 px, 60 % de opacidad), titular en sans (120-170 px) y remate en serif (×1,1). Nada más en el plano compite con ellos.
- **El titular siempre en el mismo sitio** a lo largo del vídeo (una columna fija, por ejemplo x 150 en horizontal). El ojo aprende dónde mirar.
- El contenido (la interfaz) ocupa la otra mitad. Texto y control no se pisan.
- Contraste: velo oscuro bajo el texto (degradado del 78 % al 12 %), nunca texto blanco sobre luces de la foto.

## Contención

- **Un momento especial por plano.** Si la píldora se estira, nada más se estira a la vez.
- **Un solo gesto de firma en todo el vídeo** (la cápsula que se abre en el golpe, por ejemplo). Repetido, deja de ser firma.
- Los fondos no hablan: una foto con deriva lenta, sin palabras, sin formas que corren.
- Ante la duda, quita. Un plano casi vacío con buen ritmo se ve caro; uno lleno se ve plantilla.

## Ritmo

- Plano de 4-6 s: entra el titular (palabras escalonadas, 4-5 f entre ellas), luego el control, luego la acción, luego un respiro de 15-30 f quieto antes de salir.
- Las salidas son de bloque y rápidas (14 f, acelerando); las entradas, escalonadas y largas. Nunca al revés.
- El cambio de plano cae en un golpe de la música.

## Antipatrones (rechazados por el mantenedor)

| No | Por qué | En su lugar |
|---|---|---|
| Tipografía grande decorativa corriendo de fondo | Compite con el titular y se ve de plantilla | Foto real con deriva lenta |
| Una lente, gota o máscara que destapa texto a trozos | El texto se lee a pedazos y el ojo persigue el efecto | Palabras que suben tras su borde, enteras |
| Varios textos a la vez (fondo, título, lema) | Nadie sabe qué leer | Un texto por plano |
| Gotas o formas de cristal sueltas, sin función | No es interfaz; es un salvapantallas | El cristal son los controles: tarjetas, barras, botones |
| Elegir el efecto más llamativo y luego buscarle sitio | Técnica por delante del mensaje | Las tres preguntas, y después el efecto |
| Destellos o flashes blancos en los golpes | Baratos y cansan la vista | Una onda tenue (blanco ~12 %) o un elemento compartido que se abre |

## Cristal líquido bien hecho

- Es **la capa de los controles** sobre un contenido real (foto o interfaz). Nunca es el contenido.
- Refracta lo de detrás: centro esmerilado y algo aumentado (×1,05-1,1, desenfoque 10-16 px) para que se lea encima; **canto** más aumentado (×1,25-1,35) y nítido; tinte oscuro del 30-40 %; reflejo arriba; filo con degradado blanco del 85 % al 14 %; sombra suave debajo.
- Lo «líquido» es la forma que cambia al usarse: la píldora que se estira entre pestañas, una tarjeta que se abre desde un botón. Un momento así por plano.
- Código de referencia: `assets/codigo/Cristal.tsx` (pieza horizontal, 24 s).

## Revisión con ojos de persona

Haz una hoja de 9 fotogramas y, para cada uno, contesta en voz alta: ¿qué leo primero? ¿qué se mueve? ¿se vería en la web de un producto serio? Si en algún fotograma la respuesta a la primera pregunta tiene dos cosas, ese plano se rehace.
