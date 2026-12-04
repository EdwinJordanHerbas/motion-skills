# motion-direccion

El método para dirigir **motion graphics profesionales** con Remotion, de la idea al MP4: gancho y guion, criterio visual, la imagen colgada de la música, sonido y voz, revisión medida y formatos (reel vertical, horizontal, bucle para la pantalla de un escaparate y réplica de una referencia). Recicla una **galería propia** de sonidos, música y modelos que crece con cada vídeo.

Lo que se ve dentro lo construyen dos skills hermanas: [`motion-3d`](../motion-3d/README.md) (Blender y three.js) e [`interfaces-ui`](../interfaces-ui/README.md) (kit de interfaz). Instala las tres:

```bash
claude plugin install motion-direccion@edwinjordanherbas
claude plugin install motion-3d@edwinjordanherbas
claude plugin install interfaces-ui@edwinjordanherbas
```

Instalación y requisitos comunes: [README de la colección](../../README.md).

## Qué trae

- **Gusto** (`references/gusto.md`): lo que se ha aprobado y rechazado, con fecha. Manda sobre las demás reglas de estilo.
- **Criterio** (`references/criterio.md`): índice único y una revisión de 8 preguntas; el detalle, en `references/criterio/`.
- **Formatos** (`references/formatos/`): qué cambia en un reel, un horizontal, un bucle de escaparate o una réplica.
- **Ritmo y sonido:** mapa de la música antes de animar (`pulso.py`), golpes en capas, masterizado y sincronía medida.
- **Galería** (`scripts/galeria.py`): buscar antes de generar, registrar lo que funcionó y copiarlo al proyecto.
- **Revisión medida:** volumen, silencios, zona segura, parpadeos, huecos y anchos de texto.
- **Nutrir** (`references/nutrir.md`): al terminar cada vídeo, lo aprendido va a su sitio.
- **Ejemplos** (`assets/ejemplos/`): el enfoque «historia», los estudios de cadenas de forma y la plantilla histórica «Tu marca».

## Requisitos de esta skill

Además de los comunes, una galería en tu ordenador: `setx MOTION_GALERIA "C:\ruta\a\motion-galeria"` (o `export` en macOS y Linux) y `uv run scripts/galeria.py iniciar`. Sin la variable, se usa `~/motion-galeria`.

## Sonido: opcional

La skill puede generar voz, efectos y música con ElevenLabs, con tu clave en `ELEVENLABS_API_KEY`. **Los efectos no vienen como audio**, porque los términos de ElevenLabs no permiten repartir lo generado: viene su receta (`assets/sonidos/receta.json`) y lo que generes se queda en tu galería privada.

## Antes se llamaba `video-demo-saas`

Si la tenías instalada con ese nombre, desinstálala e instala las tres de arriba. Todos los cambios, versión a versión: [CHANGELOG.md](CHANGELOG.md).

## Pruebas

Diez encargos fijos para comparar versiones: [`pruebas/motion-direccion/`](../../pruebas/motion-direccion/README.md).
