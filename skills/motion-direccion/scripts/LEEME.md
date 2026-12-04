# Scripts

Todos se ejecutan con `uv run scripts/<script>.py` y declaran sus dependencias. Los de las skills hermanas (`blender_plano.py`) viven en motion-3d.

## Ritmo y sonido

| Script | Qué hace |
|---|---|
| `pulso.py` | Mapa de la música en fotogramas: golpes, compases, energía de 0 a 1 y secciones (calma, subida, vacío, drop, groove) |
| `sincronia.py` | ¿La imagen sigue a la música? Correlación movimiento-volumen, cortes en golpe, gráfica y fotogramas de los saltos |
| `capas.py` | Capas de un efecto con ffmpeg (sub, ataque, cola e inverso) para montar golpes compuestos |
| `masterizar.py` | Compresor de bus, limitador y −14 LUFS / −1 dBTP sin volver a renderizar la imagen |
| `elevenlabs.py` | Voz con tiempos por palabra, efectos y música; caché para no pagar dos veces |
| `paquete_efectos.py` | Genera, criba y deja listos los efectos de una receta con tu clave |
| `nivelar_musica.py` | Curva de volumen de la música por fotogramas, para que nunca suene a silencio |
| `empalme.py` | Alarga un acto sin regenerar la música: repite un compás entero en el tiempo más parecido |
| `cortar_teclas.py` | Una toma de tecleo cortada en 8 teclas sueltas |
| `desfases.py` | El pico de cada efecto en fotogramas, que es su desfase |
| `picos.py` | Pico real por fotograma: en qué fotogramas se apila el sonido; `--bloques` compara pistas |
| `silencios.py` | Tramos por debajo de un umbral (aire muerto) |
| `claridad.py` | Casting de voz: qué toma se entiende mejor bajo la música y cuál tiene las eses afiladas |
| `vocal_e.py` | ¿Dice «Estudio» o «Studio»? Mide la «e» antes de la /s/ (Whisper no la distingue) |

## Imagen y revisión

| Script | Qué hace |
|---|---|
| `medir.py` | LUFS, pico real, duración y hoja de contacto de un MP4 |
| `zonas.py` | Hoja de contacto con la zona segura de anuncios verticales dibujada encima |
| `caja.py` | Ancho y centro del objeto oscuro por fotograma; avisa si toca el borde del cuadro |
| `huecos.py` | Fotogramas rotos: fondo en blanco o un objeto 3D que falta un fotograma |
| `parpadeo.py` | Capas que desaparecen un solo fotograma (distinto de sus dos vecinos): lo que `huecos.py` no ve |
| `anchos.py` | Ancho en px de un texto con la fuente real: ¿cabe en la zona segura? |
| `fotogramas.py` | Fotogramas sueltos grandes de un vídeo, para ver tipografía y detalle |
| `referencia.py` | Desglose de un vídeo de referencia: hojas cada N fotogramas, cortes, tempo y nivel |
| `curva.py` | Área, luminancia y movimiento por fotograma de una referencia: dónde cae el pico de velocidad |

## Galería

| Script | Qué hace |
|---|---|
| `galeria.py` | Busca, registra y copia recursos de la galería propia (ver `references/galeria.md`) |
