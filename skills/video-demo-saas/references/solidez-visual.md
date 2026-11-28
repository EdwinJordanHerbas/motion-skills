# Solidez visual: que no parezca hecho por IA

Un vídeo puede tener buen ritmo y buen sonido y aun así «verse IA». Casi nunca es por la animación: es por **lo que se ve dentro**. Un juego dibujado con cuatro formas, una persona hecha de óvalos, una interfaz que es una caja con esquinas redondas o una explosión de plantilla delatan el vídeo aunque todo se mueva bien. Este archivo dice qué mirar y cómo arreglarlo con lo que hay a mano.

## Lo que dicen las fuentes

Las fuentes son de estudios y de herramientas que venden su producto, sin método publicado: úsalas como lista de comprobación, no como ley.

| Criterio | Regla | Fuente |
|---|---|---|
| Luz coherente | La luz del objeto coincide en dirección, dureza y temperatura con su entorno: consistente antes que dramática | dev.to, checklist de CGI que parece falso |
| Sombra de contacto | Sin sombra donde el objeto toca el suelo, flota | dev.to |
| Reflejos | Reflejan un entorno creíble; demasiado limpios o ausentes delatan | dev.to; Rotato: el reflejo recorre las curvas del móvil |
| Peso | Acelera y frena según su material: lo blando no se mueve como el metal | dev.to |
| Fidelidad del producto | Forma, color, acabados y pantalla fieles al producto real | dev.to |
| Sin cera ni parpadeo | Textura con microdetalle, nada que cambie de luz entre fotogramas, texto que no se deforma | Digital Synopsis, fallos del vídeo IA |
| Hardware sobre oscuro | Un entorno oscuro y con contraste hace que el dispositivo se lea como objeto | Rotato |
| Revelar | De la pantalla de frente a ver el dispositivo entero, y de vuelta | Rotato |

## Las cuatro cosas que delatan, y su arreglo

| Delata | Por qué | Arreglo |
|---|---|---|
| **Contenido dibujado** (un coche de formas, una persona de óvalos) | Nadie ha visto ese juego ni esa persona; el ojo lo nota en un fotograma | Contenido de verdad: material del usuario, o **renderizado en 3D** con modelos libres (abajo). Nunca una persona inventada |
| **Interfaz caja** | Una tarjeta con esquinas redondas no es una app | La interfaz de verdad, copiada de su CSS (abajo). Solo si no hay app: densidad real, con barra de título, pestañas con contador, datos que cambian, iconos de trazo fino y sombra de dos capas |
| **Dispositivo plano** | Una tarjeta 9:16 no es un móvil | Móvil con marco de titanio, bisel, isla, botones y reflejo (`Telefono.tsx`), y cuando gira, el mismo móvil en 3D (`Telefono3D.tsx`) |
| **Efecto de plantilla** (anillo de choque, chispas en estrella) | Es el «explosivo» que se ve en cualquier pack gratuito | Lo que hace una lente: un reflejo anamórfico, una raya fina casi blanca con halo cálido y dos fantasmas, que se apaga en 6 fotogramas (`Destello.tsx` v2) |

## Una sola fuente de imagen

La regla que más consistencia da: **todo lo que enseña el producto sale del mismo material**. En «Pulso» la partida se renderiza una vez en 16:9, como la grabación del directo. Cada clip sale de ese archivo como lo sacaría el producto (recorte o juego en el centro, con sus plantillas) y se renderiza aparte a MP4. Ese MP4 es el que se ve dentro de los móviles 2D y en la pantalla del móvil 3D, así que el directo, los clips y los móviles enseñan las mismas imágenes.

```
Partida (16:9) → juego/partida.mp4 → ClipFinal n=0..4 → juego/clip-n.mp4 → móviles 2D y 3D
                                   → miniaturas de la app (fotogramas sueltos en JPG)
```

Para que el directo vaya a cámara lenta con la música sin escribir otra curva: `<Freeze frame={50 + P.tiempo(f)}><OffthreadVideo …/></Freeze>`.

## La interfaz de verdad, no una parecida

En «Pulso v5» la ventana tenía densidad de app pero era inventada: esquinas redondas, un botón píldora, espectadores y el juego dentro. La app real era plana, con asas de 7 px, un lateral, un bloque de estado que cambia de color y una rejilla de esqueletos. Una interfaz parecida sigue viéndose falsa a quien conoce el producto. Si el usuario tiene la app, cópiala:

1. **Lee el código antes de dibujar.** Busca la maqueta o el CSS real: tokens, medidas, textos y estados. Si está en su PC, pide acceso a la carpeta. No la rehagas de una captura si hay código.
2. **Dibuja en unidades de la app** (en «Pulso v6», 1030 × 910) con los valores del CSS tal cual, y escala la ventana entera con `transform: scale()`. Así cada medida sigue siendo la del CSS.
3. **Exporta las coordenadas de lo que toca el vídeo**: el botón que pulsa el cursor y el elemento del que sale el match cut. Van en unidades de la app y se pasan a la pantalla con la misma escala.
4. **Los estados de la app son las escenas.** En «Pulso v6» la calma es «En directo», el clic es «Parar directo» y la subida es «Sacando clips»: la cifra pasa del reloj al porcentaje, los pasos se encienden y los esqueletos brillan. No inventes pasos que la app no tiene.
5. **Sus transiciones, con sus tiempos**: 240 ms son 7 fotogramas. Las animaciones en bucle se cuelgan de la música: el latido de 1,4 s de la app pasa a dos golpes.
6. **Qué se puede añadir encima**: entradas escalonadas (10 fotogramas, 3 de separación) y elementos que aparecen en corcheas. **Qué no**: otra paleta, curvas donde la app es plana, botones, pestañas o cifras que no existen.
7. **El puntero**: unas dos veces su tamaño real (unos 60 px en un vertical de 1080), derecho al llegar, con el estado hover del botón antes del clic y el botón hundido 2 fotogramas.
8. **Lo que un anuncio no lleva**: logos de otras marcas (sus nombres, en texto) y datos personales. Los datos de ejemplo llevan el sello «Ejemplo».
9. **El match cut sale de un elemento real.** En «Pulso v6» el primer esqueleto 9:16 de la rejilla se suelta, se carga con el primer fotograma de su clip y se convierte en el móvil: tiene la misma forma desde el principio.

**Los clips, como los saca el producto.** Si el producto define su salida, el clip del vídeo la copia: recorte, plantillas de portada y banner, marca de agua en su sitio y subtítulos del plan que se anuncia. En «Pulso v6» cada clip sale de la grabación 16:9 del directo, con el logo que pone OBS arriba a la derecha. El recorte vertical lo deja fuera y lleva el suyo arriba a la izquierda, al 6 % y al 15 %. Un clip estilizado a mano (subtítulos amarillos palabra a palabra, barra de progreso) no es lo que el usuario va a recibir.

## Juego o escena 3D con modelos libres

- **Modelos:** los kits de Kenney (kenney.nl) son CC0 y tienen coches, pistas, ciudades, muebles y personajes. Si el CDN está bloqueado desde la nube, hay copias en repositorios públicos de GitHub que se pueden clonar (en «Pulso v5»: `kidscancode/3d_car_sphere`). Apúntalo en `LICENCIAS.md`.
- **Luz:** HDRI de Poly Haven (CC0) con el paquete npm `@pmndrs/assets`, que se instala sin descargar nada aparte. El HDRI da la luz y los reflejos; el cielo va aparte (un degradado), porque un HDRI pequeño de fondo se ve borroso.
- **Lo que lo hace parecer un juego y no una maqueta:** pintura con laca (`MeshPhysicalMaterial`, `clearcoat: 1`, color saturado), tone mapping ACES con exposición 0,9, sol bajo de lado con sombras que siguen al coche, niebla del color del horizonte, sombra de contacto bajo cada coche, cámara de persecución con retraso y un fov que se abre con la velocidad, y un HUD con su propio color (no el de la marca, para que no compita).
- **Carrera determinista:** cada coche es una distancia `s(f)` sobre una spline cerrada; el jugador frena en las curvas, los rivales van al 92 % y pierden ritmo cuando los pasan, y los adelantamientos caen en fotogramas elegidos. El código está en `assets/codigo/partida/`.
- Los modelos de Kenney traen el origen en una esquina: céntralos con su caja antes de colocarlos.

## El móvil 2D y el 3D, iguales

- **2D (`Telefono.tsx`):** todas las medidas salen de la anchura de la pantalla: marco 2,8 %, bisel 3,4 %, radio de pantalla 13 %, isla 34 × 10 %. El marco es un degradado cónico (luz y sombra del metal), el filo interior una línea de 1 px y el reflejo del cristal se desliza con el giro.
- **3D (`Telefono3D.tsx`):** el mismo contorno extruido con bisel (el canto de titanio pulido), cristal negro delante, la pantalla con el clip como textura, isla, botones y trasera esmerilada con cámaras. HDRI de estudio para los reflejos.
- **Relevo invisible:** cámara con fov 18° a `H / 2 / tan(9°)`, así 1 unidad = 1 px en el plano del móvil. En giro 0 el 3D cae encima del 2D, con la misma escala y el mismo giro en z; se cambia uno por otro en ese fotograma.
- **Cuándo girar:** cuando el plano se queda quieto. En «Pulso v5» el carril de clips se para en el empujón de cámara y el del centro gira −40° con un muelle lento, enseña el canto y vuelve a 0 antes de juntarse para el logo.
- **Textura de vídeo en 3D:** `useOffthreadVideoTexture` llega después del render del fotograma. Si la malla se crea sin textura, el material no se recompila y la pantalla sale blanca o negra. Crea la malla cuando ya hay textura y retén la captura con `delayRender` hasta repintar el lienzo con `advance()` (código en `Telefono3D.tsx`).

## Revisión

1. ¿Hay algo dibujado que represente algo real (un juego, una persona, una foto)? Cámbialo por material real o renderizado.
2. ¿La interfaz es la de verdad, copiada de su CSS, con sus estados y sus textos? Si no hay app, ¿tiene la densidad de una real?
3. ¿El dispositivo tiene canto, bisel, reflejo y sombra de contacto?
4. ¿Algún efecto se reconoce de un pack de plantillas?
5. ¿Lo que se ve en el directo, en los clips y en el móvil es el mismo material, y los clips son los que saca el producto?
6. ¿Los datos de ejemplo llevan su sello «Ejemplo» (innegociable 1)?
