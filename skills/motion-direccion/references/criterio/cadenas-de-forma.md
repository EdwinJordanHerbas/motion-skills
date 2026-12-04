# Cadenas de forma: el motion graphic de estudio

Sale de analizar fotograma a fotograma cuatro motion graphics profesionales de producto (29/11/2026) y rehacer sus movimientos en Remotion con formas neutras. `movimiento-medido.md` da las curvas de cada objeto. Este archivo da cómo se encadena un vídeo entero para que el ojo nunca salte.

**La idea:** en un motion graphic profesional **nada aparece sin causa**. Cada cosa nueva nace de la anterior: cambia de forma, la empuja o la trae algo en movimiento. Si quitas un corte, el vídeo sigue siendo un solo plano.

## Las seis técnicas

### 1. Hilo guía
Un punto de 18 px recorre una curva (seno de 70 px de amplitud) y deja el trazo a su paso. La cámara lo sigue con retraso y **se posa antes que el punto**, con su destino ya centrado. Donde pasa el punto nacen cosas: una palabra, un icono o la retícula siguiente.
- Punto: velocidad casi constante, `bezier(0.4, 0, 0.6, 1)`, unos 90 f a 30 fps.
- Cámara: `bezier(0.5, 0, 0.2, 1)`, empieza 6 f después y acaba 10 f después.
- Sirve de gancho sin texto: el ojo se engancha a algo que se mueve desde el fotograma 0.

### 2. Máscara que crece en dos tiempos
Un elemento pequeño de una retícula (un círculo entre 16) se convierte en máscara con contenido dentro.
- **Tiempo 1:** crece con expo-out `bezier(0.16, 1, 0.3, 1)` en 18 f. Medido: el pico de velocidad cae en los 2 primeros fotogramas y el 80 % del recorrido está hecho en el primer tercio.
- **Pausa** de 6-8 f.
- **Tiempo 2:** salta a pantalla completa con ease-in `bezier(0.7, 0, 0.84, 0)` en 5-6 f, y el radio pasa a 0 a la vez. Acelera hacia el corte.
- Justo detrás, entran formas geométricas planas (medio círculo, cuarto de círculo) desde los lados, con expo-out y 2 f de desfase entre ellas, y parten el cuadro en la escena nueva.

### 3. Cadena de morph de un indicador
Un solo objeto cuenta un proceso entero:

| Paso | Qué cambia | Duración (30 fps) | Curva |
|---|---|---|---|
| Barra que se llena 0→100 | ancho del relleno + cifra que rueda | 40 f | `(0.3, 0, 0.2, 1)` |
| Barra → píldora | ancho 700 → 120 | 8 f | expo-out |
| Píldora → círculo | alto = ancho, radio = mitad | 5 f | expo-out |
| Círculo → anillo de cristal | relleno transparente, borde y sombra de color | 10 f | expo-out |
| Se traza el check | `strokeDashoffset` 1 → 0 | 10 f | `(0.6, 0, 0.2, 1)` |
| Confeti | nace cuando el check **termina** | 30-50 f | sale rápido (`1 − e^(−3t)`) y cae con gravedad `t²` |

Luego el check se encoge en una tarjeta, la tarjeta se duplica en un carrusel que corre a un lado y la cámara se aleja hasta la interfaz entera, inclinada en 3D (`rotateX 18°`, `rotateZ −6°`, escala 0,62). El objeto del principio sigue en pantalla, ahora como una pieza más de la app.

### 4. Cambio de paleta por cortinilla
El fondo no se funde: una forma (círculo que crece desde el objeto protagonista, o un rectángulo que barre) trae el color nuevo. Medido: 1 cambio de paleta cada 4-6 s. La paleta de cada escena son 2 colores planos + 1 acento; el acento es el que salta de escena en escena (por ejemplo el círculo rojo entre 15 crema).

### 5. Muro → niebla → icono → marco
Para pasar de «mucha interfaz» a «la marca»:
1. Muro de tarjetas reales en retícula, con un degradado de luz que lo barre despacio.
2. El muro se desenfoca (0 → 14 px), se aclara un 75 % y crece un 8 %: niebla blanca.
3. Del centro sale el icono de la app: escala 0,55 → 1, desenfoque 12 → 0, sube 60 px. Expo-out en 12 f.
4. El logo del icono se dibuja (trazo de 0 a 85 %, luego el punto central).
5. Un marco blanco crece **detrás** del icono y pasa a ser la pantalla del móvil o la ventana. Icono → contenedor → pantalla.

### 6. Paso a oscuro
Para el clímax, corte seco de claro a oscuro con el dispositivo en 3D y rayas de luz de neón alrededor. Es el único corte seco del vídeo y por eso pega.

## Reglas que salen de aquí

1. **Antes de animar, escribe la cadena:** una línea por objeto con «nace de → se convierte en → muere en». Si un elemento no tiene «nace de», no entra.
2. **Las entradas empiezan a máxima velocidad** (expo-out). Nada de arranques lentos con `ease-in-out` en algo que entra.
3. **Las salidas y los saltos a pantalla aceleran hacia el corte** (ease-in, 5-6 f).
4. **Un solo corte seco por vídeo**, y que sea el clímax.
5. **El texto entra entero.** Las referencias que meten palabras una a una con desenfoque están en el límite de lo que no queremos; la frase entera con un empujón de escala basta.
6. **Los objetos de la app se enseñan limpios:** tarjeta blanca, radio 8 % del lado, sombra azulada suave (`0 18px 50px rgba(40,60,140,.18)`), padding 6 % del lado.

## Cómo medir una referencia

```
uv run scripts/referencia.py <vídeo>        # hojas de contacto y cortes
uv run scripts/curva.py <vídeo> f0 f1       # área, luminancia y movimiento por fotograma
ffmpeg -i <vídeo> -vf "select='between(n,a,b)*not(mod(n,2))',scale=320:-1,tile=12x1" tira.jpg
```

`curva.py` mide el área que difiere del color del fondo: su raíz es el radio de una máscara que crece, y su derivada da dónde cae el pico de velocidad. Con eso se elige la curva.

## Estudio en código

`assets/ejemplos/estudios/Estudios.tsx`: los cuatro movimientos (hilo guía + máscara, barra → check + confeti, check → carrusel → interfaz, muro → niebla → icono → marco) en 16 s, sin marca ni contenido de nadie.
