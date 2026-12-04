# Criterio visual: índice y revisión única

Este es el único punto de entrada al criterio. Primero manda `gusto.md` (lo que el usuario ha dicho); después, estas reglas. El detalle de cada tema está en `references/criterio/` y solo se lee cuando el plano lo pide.

## Qué leer según el plano

| Si el plano… | Lee |
|---|---|
| tiene que parecer de estudio (cortes, color, cámara, tiempos) | `criterio/criterio-profesional.md` — 18 reglas con su fuente y recetas probadas |
| hace que algo nazca, se transforme o pase a otro plano | `criterio/cadenas-de-forma.md` — hilo guía, máscara en dos tiempos, cadena de morph, paleta por cortinilla |
| lleva rótulos, cursor, tecleo, magia («¡pum!») o un paso de acto | `criterio/transiciones-estilo.md` |
| tiene texto y acción a la vez, o va a redes con interfaz encima | `criterio/atencion-ojo.md` — un foco cada vez, rótulo junto a su objeto, zona segura |
| enseña un producto real, un juego, un móvil o datos | `criterio/solidez-visual.md` — que no parezca IA, una sola fuente de imagen, enfoque «historia» |
| cierra con un logo | `criterio/cierre-logo.md` — la gota de cristal |
| es una interfaz, un muestrario o cristal líquido | `criterio-visual.md` de la skill interfaces-ui |
| es un objeto, escenario o dispositivo 3D | `blender-remotion.md` de la skill motion-3d |

## Las reglas que más se olvidan

1. **Contar, no enumerar.** Cada plano empuja la historia (problema, giro, alivio). Si un plano solo enseña una función, sobra o se convierte en consecuencia de otro.
2. **Algo se mueve antes del fotograma 30 y hay texto antes del 15.** El gancho no espera.
3. **Una idea y un color fuerte por plano**, más neutros. La paleta cambia entre actos con una forma, no con un fundido.
4. **Continuidad de mirada:** un elemento viaja, toca a otro y ese se transforma. Un clic que abre otra interfaz es la única excepción a «nace de algo».
5. **Los cortes caen en un golpe y en el fotograma más rápido** del movimiento (match cut o corte en acción). Un solo corte seco, en el clímax.
6. **Ningún plano quieto más de 2 s** sin un empujón de cámara (≈15 % en 10 fotogramas).
7. **Nada lineal ni que llegue sin asentarse.** Entradas expo-out, salidas ease-in.
8. **Profundidad con prioridades:** lo principal nítido, lo demás desenfocado pero presente. Polvo, grano y viñeta iguales en todos los planos.
9. **El texto entra entero**, sin revelados por trozos ni tipografía de fondo.

## Revisión única antes de entregar

Pásala sobre la hoja de contacto (`scripts/medir.py`), los fotogramas de cada entrada y `scripts/sincronia.py`. Un «no» se arregla antes de enseñar el vídeo.

1. **Gancho:** ¿el primer segundo se mueve y plantea algo? ¿Se entiende qué es el producto?
2. **Historia:** ¿cuenta algo, o enumera? ¿El motion graphic es el protagonista y el metraje real apoya?
3. **Causa:** ¿todo nace de algo y se convierte en algo? ¿Hay algo que «aparece de golpe»?
4. **Foco:** ¿hay un solo foco en cada momento? ¿Se lee cada rótulo antes de que la escena actúe?
5. **Realismo:** ¿hay algo dibujado que represente algo real? ¿El dispositivo tiene canto, bisel, reflejo y sombra? ¿Algún efecto se reconoce de un pack?
6. **Detalle:** ¿los objetos protagonistas tienen su detalle (hora, cámara, textura, desgaste)? ¿El acabado es igual en todos los planos?
7. **Ritmo:** ¿sincronía ≥ 0,5 y cortes en golpe? ¿Algún plano pasa de 2 s sin moverse?
8. **Silencio y datos:** ¿se entiende con el sonido apagado? ¿Los datos de ejemplo llevan su sello y el logo va tal cual?
