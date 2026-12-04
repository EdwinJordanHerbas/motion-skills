# Lección: el cristal líquido se luce con contención, no con efectos

- **Skill:** interfaces-ui
- **Versión de la skill:** 0.1.0
- **Agente y modelo:** Claude Code
- **Fecha:** 2026-11-24

## Qué se pidió

Una pieza horizontal (1920 × 1080, 24 s, sin voz) que recalcara el cristal líquido y el motion graphics, con el banco de sonidos de cristal líquido y sin gastar créditos.

## Qué falló

La primera versión era técnicamente correcta y visualmente un fracaso. El mantenedor la rechazó porque las letras del fondo se veían poco profesionales y porque las gotas destapaban el texto trozo a trozo. Los antipatrones:

1. **Tipografía decorativa de fondo.** Palabras grandes que corren detrás «para dar textura». Compiten con el titular, ensucian el plano y gritan «plantilla».
2. **Una lente o gota que destapa texto.** El texto se lee a trozos, y el ojo persigue el efecto en vez de leer. Ningún producto real enseña así su mensaje.
3. **Texto contra texto.** Mundo de fondo, título escondido y lema, todo a la vez. Nunca hubo una sola cosa que leer.
4. **La técnica por delante del diseño.** Se eligió el efecto más llamativo (máscara «goo», refracción con desplazamiento) y luego se le buscó sitio. Debe ser al revés: primero el mensaje y la jerarquía, después el efecto que los sirve.
5. **El cristal sin función.** Gotas sueltas que flotan no son interfaz. El cristal líquido de verdad es la capa de los controles (barras, tarjetas, botones) encima de un contenido.

## Cómo se arregló

Se rehízo desde el criterio, no desde la técnica:

1. **Fondo:** una foto de verdad con una deriva lenta y un velo oscuro a la izquierda para leer.
2. **Un titular por plano**, siempre en la misma columna (x 150), en tres pisos (antetítulo, palabra en sans, remate en serif). Cada palabra sube tras su borde con escalonado, y sale rápida, acelerando.
3. **El cristal son los controles:** la tarjeta de luces, música, temporizador, aviso y barra de pestañas. Cada panel refracta la foto que tiene detrás:
   - centro esmerilado y algo aumentado (×1,07, desenfoque 14) para que el texto se lea;
   - canto mucho más aumentado (×1,32) y nítido, como el borde grueso de una lente;
   - tinte oscuro (~34 %), reflejo arriba, filo con degradado y sombra suave.
4. **Un solo momento «líquido» por plano:** la píldora de la barra se estira entre pestañas (el borde de delante va por delante del de detrás). En el cierre, una cápsula se abre como elemento compartido hasta llenar el cuadro, en el golpe de la música.
5. **Cada sonido es una acción visible** (toque, interruptor, arrastrar, aviso), nada suena «por ambiente».

## Regla propuesta

Antes de elegir un efecto, responde tres preguntas: qué se lee en este plano (una sola cosa), qué hace el usuario (una sola acción) y qué efecto ayuda a entender esa acción. Prohibido: tipografía decorativa de fondo, texto revelado por lentes o gotas y dos textos compitiendo. El cristal líquido refracta contenido real detrás de controles reales; nunca es el contenido.

## Comprobación antes de compartir

- [x] No hay nombres de marcas, clientes ni personas.
- [x] No hay textos, precios, pantallas ni logotipos reales de un cliente.
- [x] No hay rutas locales, correos, claves ni identificadores de voces.
