# Lección: la imagen no seguía a la música

- **Skill:** video-demo-saas
- **Versión de la skill:** 0.4.0
- **Agente y modelo:** Claude Code con Opus 5.5
- **Fecha:** 2026-11-27

## Qué se pidió

Spots verticales de 20 y 30 s para una app propia, sin voz en uno y con voz en otro, con música, ambiente y efectos.

## Qué falló

«Las transiciones no son profesionales, no es fluido». El usuario creía que solo sonaba un sonido a la vez. Medido: la correlación entre movimiento de la imagen y volumen era −0,22 y −0,15 (la imagen se movía más con la música tranquila que con la fuerte) y solo 3 de 10 cortes caían a un fotograma o menos de un golpe. Las pistas sí sonaban a la vez; los golpes grandes eran un solo archivo y el ambiente no cambiaba con la música.

## Cómo se arregló

Mapa de la música antes que la imagen (`scripts/pulso.py`), y la imagen leyéndolo con `assets/codigo/pulso.ts`: cámara lenta en la calma (`tiempo`), anticipación de 7 fotogramas antes del drop, más elementos con la energía, escenas en primer tiempo de compás y un paso por golpe. Los golpes, en cinco capas alineadas (`scripts/capas.py`), un ambiente que manda en la calma y se corta en el vacío, y un masterizado final (`scripts/masterizar.py`) porque las capas apilaban el pico en el drop. Resultado en un vídeo de prueba de 13 s: +0,50 y 2 de 2 cortes en golpe (`scripts/sincronia.py`).

## Regla propuesta

Saca el mapa de la música antes de animar y cuelga de él la velocidad, los cortes y cuántos elementos hay en pantalla, porque una animación bien hecha que va por su lado se ve correcta pero no fluida.

## Comprobación antes de compartir

- [x] No hay nombres de marcas, clientes ni personas.
- [x] No hay textos, precios, pantallas ni logotipos reales de un cliente.
- [x] No hay rutas locales, correos, claves ni identificadores de voces.
