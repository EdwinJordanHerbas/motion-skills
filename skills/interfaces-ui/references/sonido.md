# Sonido de las interfaces

Los efectos no vienen como audio: los términos de ElevenLabs no permiten repartir lo generado. Aquí están las recetas, los volúmenes y los desfases medidos para generarlos con tu cuenta y colocarlos.

`paquete_efectos.py`, `elevenlabs.py`, `medir.py` y `silencios.py` viven en la skill motion-direccion (`scripts/`). Lo que generes y quede en el vídeo se registra en la galería (`galeria.md` de motion-direccion).

## Generar el paquete

```
uv run scripts/paquete_efectos.py assets/sonidos/receta.json public/ui/sfx
uv run scripts/paquete_efectos.py assets/sonidos/receta-cristal.json public/ui/sfx
```

- Pide 3 tomas por efecto, las criba por medida (duración activa, graves bajo 150 Hz, agudos sobre 6 kHz) y se queda con la mejor, recortada y normalizada.
- El tecleo se corta en `tecla0.wav`…`tecla7.wav`. El `aire` se pide en bucle y se alarga a 40 s.
- Todo queda en una caché local: repetir no vuelve a cobrar. Con `--solo pop,toque` generas solo esos.
- **Antes de generar, di al usuario cuánto audio se pide y espera su sí.** Los 22 efectos de `receta.json` suman unos 70 s de audio con sus 3 tomas, y los 17 de cristal, unos 50 s. Mira tus créditos con `uv run scripts/elevenlabs.py plan`.
- Si ya tienes los efectos generados de otro vídeo, cópialos a `public/<proyecto>/sfx` en vez de volver a pedirlos.

Lo que generes lo puedes usar en tus vídeos según los términos de tu plan (el gratuito no permite uso comercial), pero no lo publiques suelto como paquete de sonidos.

## Volúmenes y desfases del ejemplo

`Interfaces.tsx` los tiene en `SFX`. El desfase (en fotogramas, negativo = antes) adelanta el arranque para que el pico caiga en el fotograma de lo que lo produce. Todo se multiplica por `FX_GANA` (1,8) y por la mezcla general.

| Efecto | Vol. | Desfase | Cuándo |
|---|---|---|---|
| `toque` | 0,14 | −1 | El toque aprieta |
| `ui-click` | 0,22 | −4 | El control cambia de estado |
| `deslizar` | 0,14 | −13 | Arrastrar un deslizador (con toques suaves cada 4 f, como háptica) |
| `pop` | 0,20 | 0 | Algo aparece con muelle |
| `card-in` | 0,18 | −8 | Tarjeta que entra |
| `transicion` | 0,16 | −9 | Cada revelado de escena |
| `magia` | 0,12 | −10 | Aparición con destello |
| `success` / `publicado` | 0,22 / 0,20 | −1 / 0 | Éxito y cada notificación |
| `contador` | 0,16 | −6 | Números que ruedan |
| `sello`, `boton`, `soltar` | 0,18 / 0,20 / 0,14 | −2 / 0 / 0 | Sello «Ejemplo», botón con estados, soltar |
| `rodar`, `zoom`, `giro` | 0,10 / 0,16 / 0,14 | −16 / −12 / −9 | Movimientos de cámara y giros |
| `golpe` + `logo-hit` | 0,16 + 0,24 | −1 / 0 | El golpe de la música en la marca |
| `tinta`, `slice`, `vibra` | 0,18 / 0,10 / 0,12 | −16 / −4 / −3 | Revelado en semitono, corte, aviso en el móvil |
| `aire` (bucle) | 0,03 → 0,13 | — | Fondo continuo que crece en el cierre |

## Cristal líquido (`receta-cristal.json`, prefijo `lg-`)

Para interfaces de cristal líquido: todo suena a vidrio y a líquido, nunca a clic de plástico. Volumen base y desfase medido de cada uno:

| Archivo | Vol. | Desfase | Cuándo |
|---|---|---|---|
| `lg-toque` | 0,16 | 0 | Toque en botón o pantalla de cristal |
| `lg-gota` | 0,24 | 0 | El «pop» de lo que aparece; sube de tono con la escala |
| `lg-interruptor` | 0,30 | 0 | Interruptor, selector, casilla |
| `lg-tecla0`-`7` | 0,24 | 0 | Teclado táctil |
| `lg-abre` / `lg-cierra` | 0,22 / 0,20 | −10 / −16 | Panel que se estira desde su botón y se recoge |
| `lg-fusion` | 0,22 | −10 | Dos burbujas que se funden |
| `lg-elastico` | 0,20 | −9 | Rebote al final de un scroll o arrastre |
| `lg-lamina` | 0,20 | −11 | Tarjeta de cristal que entra deslizando |
| `lg-deslizar` | 0,20 | −8 | Gesto de deslizar |
| `lg-barrido` | 0,22 | −15 | Cambio de escena |
| `lg-lente` | 0,20 | −10 | Zoom o lupa |
| `lg-brillo` | 0,12 | −2 | Reflejo que barre el cristal |
| `lg-ok` / `lg-error` / `lg-aviso` | 0,30 / 0,28 / 0,24 | −2 / 0 / 0 | Hecho, rechazo, notificación |
| `lg-golpe` | 0,40 | 0 | Marca (con `logo-hit` si pide cuerpo) |

**Criba.** Los prompts de cristal salen brillantes. «Crystalline click» chirriaba (83 % de la energía sobre 6 kHz) y se arregló con «muted mid-range glassy thock, no high-pitched ring». Un golpe de cristal retumbaba (95 % de graves) hasta pedir «thick glass slab set down firmly, no sub bass», y queda con `max_graves` 0,6.

## Un efecto nuevo

Sigue el mismo estilo de prompt: qué es, dos o tres adjetivos («soft, short, clean»), lo que no quieres («no reverb», «no low rumble», «not boomy») y «one-shot». Fija la duración y pide 3 o 4 tomas:

```
uv run scripts/elevenlabs.py efecto "Soft short interface toggle switch click, clean, no reverb, one-shot" 0.5 sfx/toggle.mp3 --influencia 0.6 --toma 0
```

Si lo vas a reutilizar, añádelo a la receta con su familia (`tick`, `whoosh`, `hit`, `bed`…), para que pase la misma criba.

## Mezcla

- La música va por debajo de los efectos solo en los golpes; el resto del tiempo manda ella. En el ejemplo, la música lleva su golpe en f600 y todo el guion cuelga de sus golpes.
- Objetivo: −16 LUFS integrados ± 1 y pico real por debajo de −1 dBTP (`medir.py`).
- Sin tramos de 0,3 s por debajo de −29 LUFS momentáneos (`silencios.py`).
