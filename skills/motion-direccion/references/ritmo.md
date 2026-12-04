# Ritmo: la imagen colgada de la música

Un motion graphic se siente fluido cuando la imagen y el sonido respiran juntos: empieza tranquilo y lento, se tensa, se para un instante y, cuando entra la parte fuerte de la música, todo se multiplica (más elementos, más velocidad, más capas de sonido). Si cada animación está bien hecha pero va por su lado, el vídeo se ve «correcto» y no engancha.

## El diagnóstico que lo destapó (27 nov 2026)

Medido con `scripts/sincronia.py` sobre dos spots verticales hechos con la versión anterior y sobre la prueba de esta versión:

| Vídeo | Movimiento ↔ volumen | Cortes en un golpe | Qué pasaba |
|---|---|---|---|
| Spot A (20 s, 1080×1920) | −0,22 | 3 de 6 | El caos se movía mucho con la música tranquila y la parte fuerte iba más quieta |
| Spot B (30 s, 1920×1080) | −0,15 | 0 de 4 | Los cortes caían de 2 a 8 fotogramas fuera del golpe |
| **Pulso (13 s, esta versión)** | **+0,50** | **2 de 2** | Calma lenta, vacío de 7 fotogramas y drop con todo en el golpe |

Y no era que sonara un solo sonido a la vez: Remotion mezcla todas las pistas a la vez y en los vídeos ya sonaban música, voz, aire y efectos juntos. Lo que faltaba era que **cada momento grande sonara en capas** y que **el ambiente y la energía cambiaran con la música**. Un golpe hecho con un solo archivo suena a efecto suelto; hecho con cinco capas alineadas suena a cine.

## El método, en cuatro pasos

### 1. Mapa de la música antes que la imagen

```
uv run scripts/pulso.py public/musica.wav src/pulso.json --desde 156 --hasta 545
```

Da los golpes, los compases, una curva de energía de 0 a 1 por fotograma y las secciones `calma`, `subida`, `vacio`, `drop` y `groove`. **Elige el tramo de la música para que el drop caiga entre el 35 % y el 45 % del vídeo**: en un vídeo de 13 s, hacia los 5,5 s. Antes, no da tiempo a la calma; después, la parte fuerte se queda corta. `--desde` recorta el principio de la música (y en Remotion se usa el mismo número en `trimBefore`).

El drop es el mayor salto de graves desde el hueco del segundo anterior, no el primer golpe fuerte: en la música de la prueba hay un golpe de aviso a los 8 s y el drop real, con el bajo, a los 10,7 s.

### 2. La imagen lee el mapa (`assets/codigo/pulso.ts`)

```ts
import datos from './pulso.json';
import {crearPulso, estela, cuantos, type DatosPulso} from './pulso';
const P = crearPulso(datos as DatosPulso);
const DROP = P.d.drop;
const RAIL = P.d.compases[3]; // las escenas empiezan en un primer tiempo
```

| Qué | Cómo | Para qué |
|---|---|---|
| Cámara lenta en la calma | `P.tiempo(f)` en vez de `f` para todo lo que se mueve | Avanza a 0,3× con la música tranquila y a 1,4× en el drop. La flecha llega despacio sin escribir otra curva |
| Más elementos con la energía | `cuantos(P, f, 16, 64)` | Polvo, chispas, marcadores: pocos en la calma, muchos en el drop. Nunca bajan |
| Latido | `1 + 0.03 * P.latido(f)` en la escala | Todo respira en cada golpe; el primer tiempo del compás pesa más |
| Moverse en el golpe y pararse | `P.escalon(f, RAIL)` | Un carril, una lista o un contador avanzan un paso por golpe, con un arranque suave de 7 fotogramas |
| Anticipación | `P.antes(f, DROP, 7)` | Los 7 fotogramas antes del drop: la cámara se encoge un 6 %, la escena pierde color, el ambiente se corta |
| Desenfoque de movimiento | `estela(pos, f, 6)` | 6 muestras de la posición dentro de un obturador de 180°, solo en el objeto que vuela |

### 2 bis. Cada elemento escucha a su instrumento

El latido mueve todo a la vez; eso es sincronía de bloque. Lo que se siente profesional es que **cada elemento responda a un instrumento distinto**, como una banda. `pulso.py` saca tres bandas por fotograma (`graves`, `medios`, `agudos`), los ataques del bombo y de los platos y un espectro de 12 bandas.

| Elemento | Escucha | Cómo |
|---|---|---|
| Aura del fondo | bombo | radio + 120 px y brillo con `P.pega(f, 'graves', 5)` |
| Polvo lejano | platos | centellea con `P.banda(f, 'agudos')`, solo la mitad de las motas |
| Polvo cercano | bombo | crece un 60 % en cada golpe de bombo |
| Clips de la izquierda | bombo | saltan 16 px hacia arriba |
| Clips de la derecha | platos | se balancean 3,5° |
| Clip central | bombo | brilla en naranja y crece un 4 % |
| Onda de la línea de tiempo | espectro | 70 barras en espejo sobre las 12 bandas reales del fotograma |
| Punto «En directo» | golpe | parpadea con `P.latido(f, 8)`, no con un coseno |
| Barra del logo | bombo | crece un 12 % cuando el logo ya está quieto |
| Cámara en el groove | bombo | 4 px hacia abajo y vuelve en 3 fotogramas |

Que el bombo y los platos no caigan siempre en la rejilla de golpes es normal (síncopas). `sincronia.py --pulso` cuenta como sincronizado un salto que cae en un golpe o en un ataque.

Reglas que salen de medir:

- **El pico visual va en el golpe, no el inicio de la animación.** Igual que los efectos llevan desfase, un barrido de círculo que tarda 12 fotogramas en abrirse tiene su mayor cambio 2 fotogramas después de empezar: empieza 2 antes. En «Pulso», el logo pasó de caer a 2 fotogramas del golpe a caer en él.
- **El vacío es silencio y quietud a la vez.** 5-8 fotogramas antes del drop: música al 55 %, ambiente a 0, cámara que aspira y escena en gris. El drop golpea por contraste.
- **En el drop entra lo nuevo de golpe y lo demás, golpe a golpe.** Tres clips salen en el drop y los otros dos en los dos golpes siguientes. Repartirlo todo en el drop lo vuelve ruido.
- **Las escenas cambian en un primer tiempo de compás** (`P.d.compases`), no en cualquier golpe.

### 3. Sonido en capas

Cuatro lechos a la vez durante todo el vídeo, y los momentos grandes compuestos:

| Capa | Archivo | Volumen |
|---|---|---|
| Música | la pista entera | 0,75; 55 % en el vacío |
| Ambiente (sala) | `ambiente.wav` | `mix(0.5, 0.1, energía)`: manda en la calma y se retira en el drop; 0 en el vacío |
| Aire | `aire.wav` | sigue la velocidad del objeto que se mueve (la flecha, los clips) |
| Efectos | uno por cada cosa que aparece | ver abajo |

Un **golpe compuesto** son cinco archivos con el transitorio en el mismo fotograma. Las capas salen de un solo efecto con `scripts/capas.py`:

```
uv run scripts/capas.py public/sfx/golpe.wav public/capas     golpe-sub, golpe-ataque, golpe-cola, golpe-inverso
```

```ts
// pico = fotograma del pico del archivo (desfases.py); el archivo empieza en f - pico
const golpe = (f: number, peso = 1) => [
  {src: 'capas/golpe-inverso.wav', f, vol: 0.32 * peso, pico: 29}, // succión que acaba en el golpe
  {src: 'capas/golpe-sub.wav', f, vol: 0.85 * peso, pico: 1},      // el peso (la capa que manda)
  {src: 'sfx/golpe.wav', f, vol: 0.38 * peso, pico: 1},            // el cuerpo
  {src: 'capas/golpe-ataque.wav', f, vol: 0.45 * peso},           // el clic que se oye en el móvil
  {src: 'capas/golpe-cola.wav', f, vol: 0.4 * peso, pico: 1},      // el espacio
];
```

Antes del drop van un `riser` y un barrido al revés que terminan exactamente en él (colócalos con su pico, que es su final). En el drop de «Pulso» suenan a la vez música, aire, riser, barrido inverso, las cinco capas del golpe, el golpe del logo y tres pops: doce pistas.

### 4. Masterizado

Las capas apilan picos justo en el drop (en «Pulso», +0,1 dBFS con la mezcla a −20 LUFS). No se arregla bajando los golpes, que dejan de sentirse, sino como un estudio: compresor de bus, limitador y volumen de redes.

```
uv run scripts/masterizar.py out/video.mp4 out/video-master.mp4      → −14 LUFS, pico −1 dBTP, imagen copiada
uv run scripts/sincronia.py out/video-master.mp4 --pulso src/pulso.json --grafica sinc.png
```

`sincronia.py` es la prueba final: movimiento ↔ volumen 0,5 o más y los cortes en el golpe.

## Recursos de calidad: vídeos con transparencia

Lo que en un estudio es un banco de recursos (destellos, «light leaks», polvo, humo, chispas) entra como **vídeo con alfa encima de la escena**, no dibujado cada vez dentro de ella:

- **Fabricarlos:** una composición con fondo transparente, renderizada aparte:
  `npx remotion render Destello public/recursos/destello.webm --codec=vp9 --pixel-format=yuva420p --image-format=png`
  (comprueba `ALPHA_MODE=1` con `ffprobe`).
- **Usarlos:** `<OffthreadVideo src={staticFile('recursos/destello.webm')} transparent muted />` dentro de un `<Sequence>`, con `mixBlendMode: 'screen'` para que la luz sume y no tape.
- **Comprados o generados:** packs de recursos con licencia comercial (los compra el usuario) o generados con Kling o Higgsfield sobre fondo negro y montados con `screen`. Cuestan créditos: pregunta antes, una sola toma.
- Fondos de foto y aura en lugar de degradados planos: `references/estilo-premium.md` de interfaces-ui.

## Microdetalles que suman

- Grano animado (semilla cada 2 fotogramas) y viñeta, que se apaga cuando entra un fondo claro.
- Polvo en tres profundidades: lejos pequeño y nítido, cerca grande y desenfocado.
- El botón se hunde un 8 % 3 fotogramas cuando lo pulsan y suelta una onda.
- La sombra de los objetos crece con lo que se acercan.
- Un temblor de cámara que decae en 4 fotogramas en cada golpe grande, con amplitudes distintas (5, 22 y 14 px).
- Nada de texto corriendo de fondo ni frases que se revelan a trozos: una línea entera cada vez.
