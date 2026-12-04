# motion-3d

Objetos, escenarios, luz y cámara para tus motion graphics: **Blender manejado por scripts** (sin abrir la ventana) y compuesto en **Remotion** con el mismo acabado en todos los planos. También dispositivos y móviles en three.js, y cómo usar imágenes generadas para personas y objetos que no se modelan.

Se usa junto a [`motion-direccion`](../motion-direccion/README.md), que decide qué se cuenta, lleva el ritmo y revisa.

```bash
claude plugin install motion-3d@edwinjordanherbas
```

## Requisitos de esta skill

- **Blender 4.2 o posterior.** Probado con 5.2 portable en Windows.
- **Para las piezas en three.js:** `three` (0.18x), `@remotion/three`, `@react-three/fiber` y `@pmndrs/assets`.

Todo lo demás: [README de la colección](../../README.md).

## Historia

Sale de `video-demo-saas` en la 0.9.0 de la colección: el 3D había crecido hasta ser un oficio propio. Lo anterior, en el [CHANGELOG de motion-direccion](../motion-direccion/CHANGELOG.md).
