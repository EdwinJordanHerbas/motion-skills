---
name: motion-3d
description: Objetos, escenarios, luz y cámara 3D para motion graphics, renderizados en Blender con scripts (sin abrirlo) y compuestos en Remotion con el mismo acabado en todos los planos; también dispositivos y móviles en three.js e imágenes generadas para personas y objetos que no se modelan. Úsala cuando un plano tenga que parecer real (un móvil, un portátil, un objeto con textura, un escenario) o el usuario hable de Blender, 3D, render o realismo.
license: Apache-2.0
compatibility: Blender 4.2 o posterior (probado con 5.2 portable) y un proyecto Remotion 4. three.js, @remotion/three y @react-three/fiber para las piezas en three.js. Probado solo en Windows.
metadata:
  version: "0.9.0"
  usa: "motion-direccion"
---

# Motion 3D: lo que tiene que parecer real

Esta skill construye los planos donde algo tiene que parecer de verdad: un móvil con su canto, su cristal y su hora; un papel que se arruga; un escritorio con profundidad de campo. **Blender pone los objetos, la luz y la cámara; Remotion pone la interfaz, el texto, el sonido y el acabado** (brillo, polvo, viñeta y grano, iguales en todos los planos).

Se usa junto a **motion-direccion**, que decide qué se cuenta, lleva el ritmo y revisa. Sus scripts de medida (`medir.py`, `fotogramas.py`, `caja.py`, `huecos.py`) y la galería (`galeria.py`) están en esa skill.

## Qué camino tomar

| El plano… | Camino | Lee |
|---|---|---|
| tiene objetos con material, luz real, desenfoque o un escenario | **Blender por scripts** | `references/blender-remotion.md` |
| es un móvil 3D sobre fondos de color con titulares | Blender, cámara fija y texturas con emisión | `references/blender-remotion.md`, «Vídeo plano con un móvil 3D» |
| es un dispositivo que gira con una interfaz DOM nítida, o un móvil que releva a uno 2D | **three.js dentro de Remotion** | `references/imagen-3d.md` |
| tiene una persona, una ilustración o un objeto que no se modela bien | **imagen generada** que encaje con el resto | `references/blender-remotion.md`, «Personas, ilustraciones y objetos difíciles» |

## Innegociables

1. **Lo real se renderiza.** Un objeto que representa algo real no se dibuja con CSS: sale de un render con material, luz y desenfoque.
2. **Detalle de objeto protagonista:** canto, bisel, reflejo, sombra de contacto y su contenido (hora, cámara, fondo de pantalla, textura). Los pequeños detalles son los que se notan.
3. **Profundidad con prioridades:** lo principal nítido; lo demás desenfocado pero presente.
4. **Mismo movimiento en los dos lados.** Las curvas de Blender (`expo`, `cam_e`, `back`) son las mismas que en Remotion, y cada momento cuelga de las constantes del guion.
5. **Una imagen por fotograma, renderizada suelta**, para rehacer un plano por tramos. Prueba siempre a escala baja (30-40 %) antes del plano entero.
6. **Luz que no se escapa:** los focos iluminan solo su colección (light linking); la pared lleva su propia luz.
7. **Licencias:** modelos y HDRI con licencia que permita uso comercial (Kenney y Poly Haven son CC0), apuntados en `LICENCIAS.md` del proyecto y registrados en la galería.
8. **Nada sin preguntar:** no se descargan modelos ni se generan imágenes de pago sin decir cuánto y esperar un sí.

## Flujo

1. Escribe el plano en `scripts/blender_plano.py` (al final, como el de ejemplo) con las constantes del guion.
2. Prueba un fotograma a escala baja: `blender -b --factory-startup --python blender_plano.py -- <plano> 30 30 40 salida/<plano>`.
3. Render del plano entero a una carpeta de `public/`.
4. Compón en Remotion con `assets/codigo/PlanoBlender.tsx` (`Plano`, `Capa`, `Grano`, `Polvo`).
5. Revisa con la hoja de contacto y los fotogramas de cada entrada (motion-direccion, `references/revision.md`).
6. Registra en la galería los modelos, HDRI y `.blend` que valgan para otros vídeos.

## Lo que hay aquí

```
references/blender-remotion.md   reparto de tareas, siete pasos, móvil sobre fondos de color, imágenes generadas,
                                 inmersión, medidas de luz y desenfoque, reglas y fallos ya vistos
references/imagen-3d.md          dispositivos en three.js: pantallas nítidas, entrada del portátil, móviles, cámara, lienzos con margen
scripts/blender_plano.py         utilidades (materiales, cajas con bisel, texto, curvas, luces, cámara que enfoca, portátil,
                                 móvil, carta, hoja que se arruga) y un plano de ejemplo
assets/codigo/                   PlanoBlender.tsx, Telefono.tsx, Telefono3D.tsx, mundo3d.ts y sus piezas, partida/ (carrera 3D CC0)
```

En Windows, si Blender no está en el PATH, usa la ruta completa del ejecutable (por ejemplo, la de la versión portable).
