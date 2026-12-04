# Lección: se veía IA por lo que había dentro

- **Skill:** video-demo-saas
- **Versión de la skill:** 0.5.0
- **Agente y modelo:** Claude Code con Opus 5.5
- **Fecha:** 2026-11-28

## Qué se pidió

Un anuncio vertical de 13 s para una app de escritorio que saca clips de los directos, sin voz, con música y efectos. Ritmo y sonido ya estaban aprobados.

## Qué falló

«Las animaciones se ven muy IA». El usuario no se quejó de cómo se movía nada. Se quejó de lo que se veía:

- un juego de coches dibujado con cuatro formas;
- una explosión de plantilla en el drop;
- una interfaz de cajas con esquinas redondas que no era la de la app;
- un móvil que era una tarjeta plana.

Después se probó la app real, con su HTML y su CSS, a pantalla completa. El usuario la vio «fea, poco elegante y poco intuitiva».

## Cómo se arregló

- El juego pasó a ser una carrera renderizada en 3D con modelos CC0 y luz de un HDRI. Los clips salen de esa misma grabación, como los sacaría el producto: recorte, plantillas, marca de agua y subtítulos del plan anunciado.
- El móvil se hizo en 2D y en 3D con las mismas medidas, y gira sin que se note el relevo.
- La explosión pasó a ser un reflejo de lente.
- La interfaz pasó a ser la real: su HTML y su CSS, o una copia exacta de su maqueta, con sus estados como escenas.
- Para que fuera elegante, la interfaz se enseña por piezas, grande y sola, sobre un fondo claro con una idea por plano. No se enseña la ventana entera.

## Regla propuesta

Antes de animar, cambia por material real todo lo que represente algo real (juego, persona, interfaz, dispositivo), y enseña la interfaz real por piezas grandes y solas, porque una réplica se ve falsa y la ventana entera se ve fea aunque sea la buena.

## Comprobación antes de compartir

- [x] No hay nombres de marcas, clientes ni personas.
- [x] No hay textos, precios, pantallas ni logotipos reales de un cliente.
- [x] No hay rutas locales, correos, claves ni identificadores de voces.
