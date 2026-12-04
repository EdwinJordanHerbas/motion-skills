# Se veía dibujado

**Vídeo:** réplicas de estudio de un motion graphic 3D de un curso (29/11/2026). **Skill:** video-demo-saas 0.7.0 → 0.8.0.

## Qué pasó
Se replicó un motion graphic profesional con CSS 3D en Remotion. El mantenedor vio dos fallos: los objetos no tenían textura ni composición («el paraguas del original es real, el nuestro es un dibujo») y los fondos eran manchas en vez de un ordenador de verdad con contenido. Preguntó si convenía mezclar Blender con Remotion.

## Qué se hizo
Se rehicieron primero dos planos en Blender, manejado con scripts y sin abrirlo, y se compusieron en Remotion. Convencieron, así que se hizo el vídeo entero con ese reparto, y después una réplica plano a plano en el formato del original, comparada con él en un vídeo de dos mitades.

## Qué se aprendió
- **El 3D de verdad no se imita con CSS.** Materiales, luz, cristal y desenfoque de cámara salen de un render; en Remotion se quedan el texto, las transiciones, el acabado y el sonido.
- **El acabado es lo que da la consistencia**: brillo sumado, tinte, polvo, viñeta y grano iguales en todos los planos.
- **La interfaz de una pantalla se hace en Remotion y entra en Blender como textura.**
- **Una prueba al 40 % de cada plano** cuesta segundos y evita rehacer renders de media hora.
- **Luces bajas**: con la vista «Standard», una luz de área de más de unos 500 W lo quema todo.
- Sin cristal, un fotograma vertical tarda unos 5 s; con cristal, unos 25 s.
- **Blender puede estar instalado y no encontrarse**: la versión portátil no está en el PATH. Se dijo que faltaba cuando no era verdad.
- Lo que quedó por debajo del original: la luz (materiales planos) y el sonido.

## Qué cambia en la skill
`references/blender-remotion.md` (nuevo), `scripts/blender_plano.py` (nuevo) y `assets/codigo/PlanoBlender.tsx` (nuevo). Regla 15 en el `SKILL.md`: los objetos protagonistas se renderizan, no se dibujan.
