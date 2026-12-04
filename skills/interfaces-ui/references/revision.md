# Revisión: render y medidas

## Render

- Renderiza a PNG por fotograma (`--image-format png`) y codifica después, para que el cristal y los degradados no salgan con bandas.
- Con mucho `backdrop-filter`, Chrome se carga en el render completo y alguna capa puede desaparecer un solo fotograma. Baja la concurrencia (`--concurrency 2`) y comprueba con `parpadeo.py`.
- Para enseñar el vídeo dentro de otro (en un móvil), no metas el MP4: monta la composición con `cuadro` y `sinSonido`.

Los scripts que se citan aquí (`medir.py`, `silencios.py`, `zonas.py`, `parpadeo.py`, `anchos.py`, `fotogramas.py`) viven en la skill motion-direccion: ejecútalos desde su carpeta `scripts/`.

## Medidas

Desde la carpeta de la skill, sobre el `final.mp4`:

```
uv run scripts/medir.py final.mp4 hoja.jpg 0,60,120,180,240,300,360,420,480,540,600,660
uv run scripts/silencios.py final.mp4 -29
uv run scripts/zonas.py final.mp4 zonas.jpg 0,90,180,270,360,450,540,630
uv run scripts/parpadeo.py final.mp4
```

| Script | Qué dice | Pasa si |
|---|---|---|
| `medir.py` | Duración, LUFS integrados, pico real y hoja de contacto | −16 LUFS ± 1, pico ≤ −1 dBTP |
| `silencios.py` | Tramos de 0,3 s o más por debajo del umbral | «ninguno» |
| `zonas.py` | La hoja con la zona segura dibujada | ningún texto, marca o botón en rojo |
| `parpadeo.py` | Fotogramas distintos de sus dos vecinos | ninguno, o explicados |
| `anchos.py` | Ancho de un texto con la fuente real | ≤ 823 px (ancho de la zona segura) |

Para ver detalle (tipografía, bordes del cristal), saca fotogramas sueltos grandes con `fotogramas.py`. Los picos de una hoja de contacto pueden ser dos fotogramas pegados: míralos sueltos antes de tocar nada.

## Lista de comprobación

- [ ] Cada elemento ocupa del 70 al 80 % del ancho de la zona segura.
- [ ] Cada cambio de estado tiene su toque y cae en un golpe.
- [ ] Un solo foco cada vez: el marco no entra mientras el toque se mueve.
- [ ] Nada aparece ni se va solo por opacidad.
- [ ] Siempre hay una foto detrás del cristal.
- [ ] Los datos de ejemplo llevan el sello «Ejemplo»; no hay precios ni logotipos ajenos.
- [ ] Las fotos son de Unsplash gratis y su id está en el código.
- [ ] Las tarjetas que se van no se cruzan con las que llegan (borrón de color en el cristal).
- [ ] Sin silencios, sin parpadeos y dentro de la zona segura.
