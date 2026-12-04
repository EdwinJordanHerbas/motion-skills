# Piezas de código de dirección

Se copian a tu proyecto de Remotion y se importan con rutas relativas. Los ejemplos completos están en `assets/ejemplos/` y las piezas 3D en la skill motion-3d.

| Archivo | Qué es | Depende de |
|---|---|---|
| `sonido-inmersivo.tsx` | Extracto de la intro 3D de NeumorStudio, para leer y adaptar (no compila suelto): voz que aparta la música desde su primer sonido, efectos con desfase medido y en capas, aire que sigue a la cámara, ambiente cortado por el golpe, mezcla y guarda del golpe final. Ver `references/sonido.md`, «Sonido inmersivo» | las constantes del guion y la cámara de tu composición |
| `Destello.tsx` | Reflejo anamórfico de lente de 34 fotogramas para renderizar aparte en WebM con alfa | nada |
| `pulso.ts` | `crearPulso()` lee el mapa de `scripts/pulso.py` y da funciones puras del fotograma: `energia`, `tiempo` (cámara lenta en la calma), `velocidad`, `latido`, `escalon`, `antes`, `golpeCerca` y `seccion`; más `estela()` (desenfoque de movimiento por muestras) y `cuantos()` (elementos según la energía). Ver `references/ritmo.md` | el JSON de `pulso.py` (`resolveJsonModule` en `tsconfig.json`) |
