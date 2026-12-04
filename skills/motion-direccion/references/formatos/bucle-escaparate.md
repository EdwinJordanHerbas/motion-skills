# Ficha: bucle para una pantalla de escaparate

**Para:** una tele en una vitrina o un local, de cara a la calle. Vertical u horizontal según la tele (pregunta la orientación), 10-20 s que se repiten sin fin, sin sonido.

## Qué cambia

- **Bucle perfecto.** Todo es función periódica de `f % N`. Nada se anima «desde el principio»: las transiciones están en una lista `TS` y cada curva usa la distancia con signo al corte más cercano, envuelta: `d = ((f - t + N/2) % N) - N/2`. Así el vídeo puede empezar a mitad de una transición, que además hace de gancho.
- **Rotaciones y partículas que cierran.** Se integra la velocidad y se escala para que el total sea un número entero de vueltas en N. Cada partícula da un número entero de ciclos en N; el grano usa la semilla `f % 30` con N múltiplo de 30.
- **Comprobación del empalme:** comparar f(N−1) con f0 y ver dos vueltas seguidas.
- **Se lee desde 3-4 m.** Sin zona segura de redes, pero con letra mucho mayor, una idea por pantalla y mucho contraste. Pocas palabras.
- **Sin sonido**: la regla de silencios no aplica.
- **Series:** si son varios vídeos que luego se unen, cada uno cuenta una cosa distinta (precios, cómo trabajamos, ven a vernos, cómo reservar) y comparten acabado, paleta y un elemento que pasa de uno al siguiente, para que se vean enlazados.

## Luz en Blender

Un foco estrecho sobre el objeto pinta una banda fantasma en la pared del fondo. Con light linking (`light.light_linking.receiver_collection`) los focos solo iluminan la colección del objeto y la pared lleva su propia luz (motion-3d, `blender-remotion.md`).

Lección completa: `lecciones/motion-direccion/2026-12-02-bucle-escaparate/` del repositorio.
