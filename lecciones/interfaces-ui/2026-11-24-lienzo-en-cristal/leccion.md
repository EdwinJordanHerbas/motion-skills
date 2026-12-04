# Lección: la interfaz dibujada en un lienzo, dentro de un cristal 3D

- **Skill:** interfaces-ui
- **Versión de la skill:** 0.1.0 (lo aprendido antes de publicarla)
- **Agente y modelo:** Claude Code
- **Fecha:** 2026-11-24

## Qué se pidió

Una pieza vertical de 30 s, sin voz, en three.js: una gota de cristal líquido cae al agua, se multiplica, se funde en un móvil con la pantalla de una app de reservas de ejemplo, levanta una ciudad de cristal y acaba dibujando el símbolo de la marca. Sonido con la tanda de cristal líquido y música con su clímax a los 18,5 s.

## Qué falló

La interfaz del móvil (dibujada en un lienzo 2D y pasada al shader de cristal como textura) no se veía en el pase de cristal, aunque el lienzo sí se redibujaba en cada fotograma.

## Cómo se arregló

`ShaderPass` de three.js clona los uniformes al crearse, y con ellos las texturas. El pase se quedaba con una copia de la textura, y la que se marcaba como actualizada en cada fotograma era la original. Se vuelve a enganchar la textura después de crear el pase:

```ts
this.cristal = new ShaderPass(CRISTAL);
// ShaderPass clona los uniformes (y con ellos las texturas): vuelve a enganchar los lienzos
this.cristal.uniforms.tUI.value = this.tUI;
```

Lo demás salió a la primera porque siguió la skill:

- Todo lo que se mueve sale de una función pura del fotograma (`estado(f)`), como los elementos de `ui.tsx`. Remotion puede pintar cualquier fotograma suelto y en cualquier orden.
- El sonido reutiliza los 17 efectos de cristal ya generados, con los volúmenes y desfases de `references/sonido.md`: no se gastó ni un crédito en efectos.
- El guion cuelga del golpe de la música: el momento del impacto es una constante y los demás se encadenan a ella.

## Regla propuesta

Cuando una interfaz se pinta en un lienzo y se usa como textura en un `ShaderPass`, asigna la textura al uniforme después de crear el pase, porque el pase clona los uniformes y la copia no se actualiza.

## Comprobación antes de compartir

- [x] No hay nombres de marcas, clientes ni personas.
- [x] No hay textos, precios, pantallas ni logotipos reales de un cliente.
- [x] No hay rutas locales, correos, claves ni identificadores de voces.
