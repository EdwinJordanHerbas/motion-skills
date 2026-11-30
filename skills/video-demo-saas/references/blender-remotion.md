# Blender + Remotion: objetos de verdad, compuestos

Un plano hecho solo con CSS (planos con degradados, `perspective`, sombras pintadas) se ve **dibujado**: no tiene materiales, ni luz que rebote, ni desenfoque de cámara. Un motion graphic de estudio es 3D renderizado y después compuesto. Este es el reparto que funciona y cómo se hace sin abrir Blender.

## Antes de empezar

- **Busca Blender donde esté.** Puede ser una versión portátil que no está en el PATH ni en la carpeta de programas. Mira también en la carpeta de programas del usuario y, si no aparece, pregunta dónde lo tiene antes de decir que falta. Instalarlo es cosa del usuario.
- **Formato.** Para publicar, vertical 1080×1920. Para estudiar una referencia, su mismo formato y sus mismos fotogramas por segundo (`ffprobe`), o los cortes no coinciden.

## Quién hace qué

| Parte del plano | Dónde | Por qué |
|---|---|---|
| Objetos y escenario (portátil, botón, papel, paraguas, carpeta) | Blender | Materiales, luz, sombras suaves, cristal |
| Cámara y desenfoque de ese plano | Blender | La profundidad de campo tiene que salir del mismo render |
| La pantalla de un dispositivo, una tarjeta, una nota | Remotion → textura → Blender | La interfaz se dibuja nítida en Remotion, se saca como imagen y se pega en el objeto |
| Rótulos, interfaz en primer plano, tipografía cinética | Remotion | Texto nítido y cambios al fotograma |
| Transiciones (barridos, destellos, cortinillas, estallidos) | Remotion | Son formas planas y van al fotograma |
| Acabado: brillo, tinte, polvo, viñeta, grano | Remotion, encima de todo | Es lo que une planos 3D y 2D en un solo vídeo |
| Sonido | Remotion | Como siempre (`sonido.md`) |

Un objeto que tiene que quedar **entre** el fondo y un rótulo (un paraguas delante de una palabra) se renderiza con transparencia (PNG) y se pone como capa.

## Los siete pasos

1. **Desglose.** Una línea por plano: fotogramas, objetos, de dónde a dónde va la cámara, qué texto lleva. Marca cuáles son 3D y cuáles 2D. Si se parte de una referencia, sácale tiras de 6 fotogramas por segundo (`ffmpeg -ss N -t 4 -vf "fps=6,scale=480:-1,tile=6x4"`) y apunta el fotograma de cada corte. Guarda la tabla: es lo que permite retomar el trabajo.
2. **Texturas.** Lo que lleve texto o interfaz dentro del 3D (pantallas, tarjetas, notas) se hace como una composición de Remotion de un fotograma, con el tamaño en las propiedades, y se saca con `npx remotion still`. Nada de escribir interfaz con el texto 3D de Blender.
3. **Planos.** Copia `scripts/blender_plano.py` al proyecto y añade una función por plano. Cada función monta la escena y recorre los fotogramas: coloca objetos y cámara con las mismas curvas que en Remotion y renderiza ese fotograma.
4. **Prueba barata.** Dos o tres fotogramas de cada plano al 33-40 %: 3-6 s cada uno. Mira todas las pruebas juntas en una hoja y corrige encuadre y luz. Hasta que no convencen, no se lanza el render entero.
5. **Render entero**, en segundo plano y en un solo encargo con todos los planos, una imagen por fotograma en `public/b3d/<plano>/`. Mientras tanto se escribe la composición.
6. **Composición** con `assets/codigo/PlanoBlender.tsx`: `<Plano>` para los opacos, `<Capa>` para los que llevan transparencia y `<Grano>` una vez encima de todo. Rótulos, transiciones y sonido, como en cualquier otro vídeo de la skill.
7. **Comparación.** Si hay referencia, un vídeo con el original arriba y el tuyo abajo (`vstack`). Las diferencias se ven en segundos. Enseña al usuario ese vídeo, no solo el tuyo.

## Vídeo plano con un móvil 3D (fondos de color y titulares)

Es el caso más corriente en un anuncio de app: un móvil de verdad que gira y cambia de pantalla sobre fondos de color liso, con tarjetas que se despegan de la pantalla y titulares grandes. Aquí Blender solo pone el móvil y lo que flota; el fondo y el texto son de Remotion.

- **Todo con transparencia.** Cada plano llama a `salida(True)` y no lleva suelo. El fondo de color, que cambia al corte, es el fondo de la composición; así un mismo render del móvil sirve para tres colores seguidos.
- **Una sola cámara fija** para todos los planos (lente 50 a 14 unidades). El móvil se acerca, se aleja y gira; la cámara no. Así el tamaño es comparable de un plano a otro y los cortes casan.
- **Pantallas y tarjetas: solo emisión.** La textura va a la emisión con fuerza 1 y el color base en negro. Si además va al color base, la luz de la escena la aclara y un lima sale amarillo.
- **Cambio de pantalla por fotograma:** `cambia(material, imagen('otra'))` dentro del bucle. No hace falta otro plano.
- **Lo que se despega de la pantalla es hijo del móvil** (`carta(...)` con `parent`): sale hacia la cámara en el eje del móvil y gira con él.
- **UV sin espejo.** En una cara que mira a la cámara, `u = 0,5 + x / ancho`. Con el signo al revés todo el texto sale del revés; se ve en la primera prueba.
- **Acabado limpio.** En un vídeo plano no van grano, viñeta ni polvo. `<Capa brillo={0.08}>` y una sombra en Remotion (`filter: drop-shadow(0 50px 50px rgba(20,20,60,0.22))`), que sustituye a la sombra de suelo.
- **Fotos e ilustraciones de personas dentro de la pantalla** no se dibujan: o un clip con licencia (`recursos.md`), o una imagen generada (sección siguiente).
- **Un golpe de sonido en cada cambio de fondo** y un deslizamiento en cada entrada del móvil; con cortes cada 10-20 fotogramas, si no suenan el vídeo se queda mudo.

Tiempo: unos 4 s por fotograma al 75 %, 360 fotogramas en unos 25 minutos.

## Personas, ilustraciones y objetos difíciles: imágenes generadas

Una persona haciendo ejercicio, una ilustración de personaje o una zapatilla no se modelan ni se dibujan con formas: quedan como figuras abstractas y es lo que más delata el vídeo. Se generan con un generador de imágenes (por ejemplo Google Flow con Nano Banana, en el navegador del usuario) y entran como una textura más.

1. **Antes de generar:** mira qué cuenta tiene la sesión y cuánto cuesta. Pon el formato en 9:16 y **un resultado** por imagen. Genera primero una sola y comprueba el saldo antes y después: si gasta créditos, se le dice al usuario cuánto y se espera su sí.
2. **Una lista en un solo mensaje.** Las imágenes numeradas, cada una con su descripción. Así salen con la misma mano.
3. **Lo que lleva cada descripción:**
   - el tipo: «realistic photo», «flat bold vector illustration» o «3D render, soft studio light»;
   - para una serie, «same illustration style» en las siguientes;
   - el fondo liso con el **color exacto de la composición** en hexadecimal («plain background #373cf0»);
   - «no text, no logos», y el sujeto centrado con aire alrededor;
   - nunca personas reales ni marcas.
4. **Descarga en tamaño original** (768×1376 en 9:16), no la miniatura. A una carpeta `public/gen/` con nombres cortos.
5. **Dónde entra:**
   - dentro de una pantalla: la composición de la textura la pone con `objectFit: 'cover'` y encima van los controles de la interfaz; de ahí a Blender como cualquier otra pantalla;
   - un objeto suelto sobre fondo liso: a cuadro completo en Remotion, con una entrada de escala y giro. Su propio fondo hace de fondo del plano.

Límites: el objeto generado no gira de verdad (si tiene que girar, se modela); el color de fondo que devuelve el generador se parece al pedido pero no es idéntico, así que no se mezcla con un fondo de la composición en el mismo plano; y al publicar se marca como contenido hecho con IA.

## Inmersión: lo que el ojo humano echa en falta

Una réplica puede tener los mismos planos, cortes y textos y seguir pareciendo de otro nivel. Lo que el mantenedor señaló al comparar, y cómo se resuelve:

| Lo que se nota | Qué hay que hacer |
|---|---|
| El objeto protagonista es una caja | Su forma de verdad (esquinas redondas, grosor, botones) y **todo su detalle interior**: fondo de pantalla, hora, cámara, aviso. Un móvil es su pantalla |
| El papel no tiene «ejecución» | Textura de papel escrito de verdad (generada) y una malla que se enrolla por una esquina y se arruga con el tiempo (`hoja` y `curva_hoja` por fotograma) |
| Todo está igual de nítido | **Foco con prioridades**: el sujeto del plano nítido y el resto desenfocado hacia los bordes, pero presente. En plano cenital la profundidad de campo no basta: se añade en Remotion un desenfoque de fondo con máscara radial |
| Lo que sale de la pantalla se queda también en la pantalla | Dos texturas de pantalla, con y sin el elemento, y el cambio en el mismo fotograma en que la tarjeta 3D nace en esa posición y tamaño |
| La acción no afecta a nada | **Efecto imán**: cuando algo estalla o sale, los objetos de alrededor se levantan, giran y se desplazan un poco hacia ello |
| El aire está vacío | Polvo luminoso (discos grandes desenfocados sumados a la imagen), trama de puntos solo en las esquinas y, en planos blancos, mota blanca que cae en diagonal |
| Los objetos de relleno están hechos por encima | Nada se minimiza: un lapicero es un vaso de malla con lápices de seis caras y punta, un clip tiene su forma de alambre, unas tijeras tienen hojas y ojos. Desenfocados, pero bien hechos |
| El zoom es genérico | Rayas de velocidad solo en el borde del cuadro, con viñeta |
| La transición es un fundido | Tiene carácter propio: una mancha con contorno, gotas y rayas de impacto |
| El render sale más claro y más rosa que la referencia | Se compara un fotograma con el original **antes** del render entero y se corrige el etalonaje del plano (contraste 1,2, saturación 1,4, brillo 0,85) |

Orden de trabajo para una segunda pasada: una captura grande del original por plano (no la tira pequeña), lista de lo que hay en ella objeto por objeto, y solo entonces modelar.

## Medidas que ya se saben

| Qué | Medida |
|---|---|
| Motor | Eevee, 32-48 muestras. Suficiente con el acabado de después |
| Vista de color | `Standard`: los pasteles salen vivos. Con `AgX` se apagan |
| Luz de área principal | 300-450 W a unas 10 unidades; relleno de 110-260 W; fondo del mundo 0,4-0,65 |
| Demasiada luz | Por encima de unos 500 W, o con el mundo a 0,8, la escena se quema a blanco |
| Demasiada poca | Con el mundo por debajo de 0,35 los blancos salen grises |
| Sombra dura de sol | Una luz de sol de 1,5 además de las de área |
| Desenfoque | Con la escena a escala de metros, f/0,16-0,6 en primeros planos y f/1-2 en generales |
| Cristal | Transmisión 0,7, IOR 1,4, barniz 1, con trazado de rayos activado **solo en ese plano** |
| Brillo | Eevee ya no trae «bloom»: se hace en Remotion sumando la misma imagen desenfocada |
| Tiempo por fotograma | Unos 5 s sin cristal y unos 25 s con cristal, a 1080×1920 |
| Resolución | 75 % para planos sin texto pequeño; 100 % si dentro hay texto que se lee |
| Texto 3D hinchado | Extrusión 0,3 y bisel 0,2 sobre un tamaño de 3,6; color saturado, que el barniz lo aclara |

## Reglas

- **Una prueba de cada plano antes del render entero.** Un fallo de encuadre visto al final cuesta el render completo.
- **El movimiento se escribe por fotograma, sin fotogramas clave.** Las mismas funciones (`expo`, `cam_e`, `back`) en Blender y en Remotion: el cursor del 3D y el destello del 2D caen en el mismo fotograma.
- **El acabado es el mismo en todos los planos.** Mismo grano, misma viñeta, tinte de la misma familia. Los planos 2D del final también lo llevan, o se nota el salto.
- **La cámara se mueve siempre un poco.** Un plano 3D con la cámara clavada vuelve a parecer una ilustración.
- **Objetos de relleno desenfocados.** Una taza, un bote de lápices, una bola: dan escala y hacen visible el desenfoque.
- **La carpeta de salida, con barras normales.** En Bash, una ruta con `\$1` escribe en una carpeta literal `$1` y todos los planos se pisan.
- **Un objeto que se acerca a cámara** se orienta copiando el giro de la cámara (cuaterniones e interpolación esférica), no sumando ángulos.
- **Lo que sale de un objeto es hijo suyo.** Las tarjetas que salen de una carpeta se colocan en las coordenadas de la carpeta, no en las del mundo.
- **Los planos con transparencia no llevan suelo.** La sombra se pinta en Remotion o no se pone.
- **Dónde suele fallar el parecido:** la luz (materiales planos, sin sombra dura) y el sonido. Son la segunda pasada, después de que el encuadre y el ritmo coincidan.

## Fallos ya vistos

| Fallo | Causa | Arreglo |
|---|---|---|
| Todo blanco | Luces en vatios pensadas para otro motor | Bajarlas a la tabla de arriba |
| El objeto principal no sale | Estaba, pero quemado, o fuera del encuadre | Prueba al 40 % y mirar |
| El fondo no se desenfoca | f/1,1 a 9 unidades casi no desenfoca | f/0,16 |
| Se ve «dibujado» otra vez | Falta el acabado, o la cámara está quieta | `<Plano>` con brillo y tinte, y deriva de cámara |
| El objeto tapa el rótulo | Render a cuadro completo delante del texto | Escalarlo y moverlo como capa en Remotion |
| Tarjetas delante de su carpeta | Colocadas en coordenadas de mundo | Hacerlas hijas del objeto del que salen |
| Texto de interfaz pobre | Hecho con el texto 3D | Textura sacada de Remotion |
| El objeto que sube no entra en cuadro | Su altura final quedaba por debajo del encuadre | Calcular la mitad visible: distancia × 36 / lente / 2, por la proporción del cuadro |
