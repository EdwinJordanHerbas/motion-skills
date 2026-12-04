# Galería propia: buscar, registrar y reciclar

La galería es una carpeta privada con todo lo que ya ha funcionado en un vídeo: efectos, ambientes, música, voces, modelos 3D, HDRI, clips e imágenes. Cada vídeo la usa y la hace crecer, así que el siguiente empieza con más material y suena con la misma calidad.

**No vive en el repositorio de la skill.** Lleva audio generado con la cuenta del usuario (los términos de ElevenLabs no permiten repartirlo) y material de clientes. La skill solo trae el script y un índice de ejemplo (`assets/galeria/indice-ejemplo.json`).

## Dónde está

- La ruta sale de la variable `MOTION_GALERIA`; si no está, `~/motion-galeria`.
- En Windows: `setx MOTION_GALERIA "C:\ruta\a\motion-galeria"` y abrir otra terminal.
- Primera vez: `uv run scripts/galeria.py iniciar` crea las carpetas y `indice.json`.

```
motion-galeria/
  indice.json            una entrada por recurso: id, tipo, etiquetas, descripción, origen, licencia, prompt, duración, huella, usos
  sonidos/efectos/       golpes, clics, barridos, frenazos…
  sonidos/ambientes/     fondos en bucle (sala, calle, aire)
  sonidos/musica/        pistas y tramos con su plan de música
  sonidos/voces/         voces generadas que puedan reutilizarse
  modelos/  hdri/        3D con licencia (Kenney, Poly Haven…) y .blend propios
  clips/    imagenes/    metraje real y gameplay; imágenes generadas buenas
  fuentes/               tipografías con licencia OFL
```

## Antes de generar o descargar: buscar

```
uv run scripts/galeria.py buscar golpe sub
uv run scripts/galeria.py buscar --tipo musica calma piano
```

Si algo encaja, se copia al proyecto con `usar` (que además apunta en qué vídeo se usó):

```
uv run scripts/galeria.py usar golpe-sub public/<proyecto>/sfx
```

Si no hay nada, se genera (ElevenLabs, con permiso y diciendo cuánto) o se descarga (con licencia que permita uso comercial, `recursos.md`).

## Después de cada vídeo: registrar lo nuevo que funcionó

Solo lo que el usuario aprobó o lo que quedó en el montaje final. Nada de tomas descartadas.

```
uv run scripts/galeria.py registrar public/<proyecto>/sfx/frenazo.wav --tipo efecto \
  --etiquetas frenazo,cinta,transicion --origen elevenlabs --licencia "ElevenLabs, plan de pago" \
  --proyecto <proyecto> --descripcion "frenazo de cinta para cortar el gancho" --prompt "<el prompt usado>"
```

- **Etiquetas** para encontrarlo luego: qué es, a qué suena o qué muestra, y para qué momento sirve (gancho, drop, cierre, transición).
- **Licencia** siempre, con la condición de uso. Sin licencia no se registra.
- **Prompt** si es generado: así se puede pedir una variación.
- El mismo archivo registrado dos veces no se duplica: suma el proyecto a sus usos.
- `uv run scripts/galeria.py revisar` avisa de archivos que faltan, sin licencia o sin registrar.

## Música

La música se registra con su plan (`--prompt` con el plan por tramos o la ruta al JSON) y su tempo en la descripción. Antes de reutilizarla, saca su mapa con `scripts/pulso.py`: el vídeo nuevo tiene que colgar de esa música, no al revés.
