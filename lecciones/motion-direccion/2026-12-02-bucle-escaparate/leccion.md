# Lección: bucle perfecto para una pantalla de escaparate

- **Skill:** video-demo-saas
- **Versión de la skill:** 0.3.1
- **Agente y modelo:** Claude Code con Opus 5.5
- **Fecha:** 2026-12-02

## Qué se pidió

Un motion vertical de 15 s (Blender + Remotion) para la tele de un escaparate que da a la calle: en bucle sin fin, sin sonido, legible de un vistazo y desde lejos. Tres tiempos: marca, precios y cómo reservar.

## Qué falló

- La plantilla está pensada para un reel con principio y final: entradas que arrancan en f0 y cierres que se apagan. En bucle eso se ve como un corte cada 15 s.
- El polvo del kit no es periódico, y la rotación de un objeto con velocidad variable no acababa en una vuelta entera: en el empalme (f449 → f0) saltaban.
- Un foco estrecho sobre el objeto atravesaba y pintaba una banda de luz fantasma en la pared del fondo, a un lado del objeto.
- La zona segura de redes (y 288-1248) no aplica: en una tele no hay interfaz encima, y lo que se lee a 3-4 m pide letra mucho mayor.

## Cómo se arregló

- **Todo es función de `f % N`.** Nada se anima «desde el principio». Las transiciones están en una lista `TS` y cada curva usa la distancia con signo al corte más cercano, envuelta: `d = ((f - t + N/2) % N) - N/2`. Así el vídeo empieza a mitad de una transición (un alejamiento), que además sirve de gancho.
- **Rotación normalizada:** se integra la velocidad (con sus acelerones en las transiciones) y se escala para que el total sea un número entero de vueltas en N.
- **Polvo y grano periódicos:** cada partícula da un número entero de ciclos en N, y la semilla del grano es `f % 30` con N múltiplo de 30.
- **Light linking** en Blender: los focos solo iluminan la colección del objeto (`light.light_linking.receiver_collection`), y la pared se ilumina aparte con su propia luz de color.
- **Texto ligado a la cámara:** el rótulo de Remotion usa las mismas curvas que la cámara 3D (escala desde el centro del objeto, desenfoque y opacidad al acercarse), así nada aparece sin causa.
- **Comprobación del empalme:** comparar f(N-1) con f0 y ver dos bucles seguidos.

## Regla propuesta

En un vídeo en bucle, escribe cada animación como función periódica de `f % N` y comprueba el empalme f(N-1)→f0, porque cualquier entrada desde f0 o cualquier ciclo que no divida N se ve como un salto cada vuelta.

## Comprobación antes de compartir

- [x] No hay nombres de marcas, clientes ni personas.
- [x] No hay textos, precios, pantallas ni logotipos reales de un cliente.
- [x] No hay rutas locales, correos, claves ni identificadores de voces.
