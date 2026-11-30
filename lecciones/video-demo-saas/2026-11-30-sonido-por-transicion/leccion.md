# Lección: réplica exacta de un vídeo de referencia, con su sonido

- **Skill:** video-demo-saas
- **Versión de la skill:** 0.10.1
- **Agente y modelo:** Claude Code con Opus 5.5
- **Fecha:** 2026-11-30

## Qué se pidió

Replicar fotograma a fotograma un concept de app de música de 13 s en horizontal, sin voz, incluido el sonido de cada transición. El vídeo de referencia juega con una sola forma que pasa de vertical a horizontal una y otra vez.

## Qué falló

- En la primera pasada, la forma se hizo con piezas distintas para cada plano (una barra, un círculo, una tarjeta), y los cortes entre ellas se notaban. En el original es una sola forma que nunca desaparece.
- El sonido se oía 4,5 dB más fuerte que el original (−9,8 frente a −14,3 LUFS). En la comparativa, la réplica parecía otro vídeo.
- Las portadas de los discos se hicieron con mosaicos y degradados en código. El mantenedor lo vio enseguida: «faltaría lo de las portadas, que son generadas».
- Al escucharlo de oído no quedaba claro qué efecto llevaba cada transición, porque la música lo tapaba.

## Cómo se arregló

1. **Mapa de sonido por transición.** Se separaron las pistas del original (música y efectos) y, con los efectos aislados, se apuntó cada golpe con su fotograma: whoosh al estirarse, pop al cerrarse, clic al pulsar, riser antes del cierre. Cada uno se buscó en el banco de sonidos, y lo que faltaba (la base de trap) se sintetizó y se añadió al banco.
2. **Una forma, muchos fotogramas clave.** Un solo componente con `w`, `h`, radio, centro y giro interpolados en una lista de fotogramas clave (`interpolate` con varios puntos). Lo vertical y lo horizontal son estados de la misma forma, y así la transición es continua.
3. **Volumen igual que el original.** Medir los dos con `ebur128` y ajustar el pico de la mezcla hasta quedar a ±0,5 LU.
4. **Portadas:** pendiente en esta réplica. La regla es usar imágenes de verdad, generadas con un modelo de imagen (marcadas como IA) o de stock con licencia.
5. **Comparativa lado a lado, dos pasadas.** Original y réplica uno junto al otro; la primera pasada suena con el audio original y la segunda con el de la réplica. Una sola pasada con los dos audios mezclados no deja juzgar ninguno.

## Regla propuesta

En una réplica, mide antes de construir: tabla de planos por fotograma, mapa de efectos por transición con las pistas separadas y loudness del original. Una forma que cambia de orientación se hace con un solo componente y fotogramas clave, nunca con piezas que se sustituyen. Las imágenes que deben parecer reales (portadas, fotos) no se dibujan en código.

## Comprobación antes de compartir

- [x] No hay nombres de marcas, clientes ni personas.
- [x] No hay textos, precios, pantallas ni logotipos reales de un cliente.
- [x] No hay rutas locales, correos, claves ni identificadores de voces.
