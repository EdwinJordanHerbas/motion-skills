# Ejemplo: enfoque «historia»

El vídeo de referencia aprobado (13 s, vertical): gancho con el contenido real a pantalla completa, el plano que se encoge hasta ser una miniatura y match cut de la miniatura al móvil. Para leer y adaptar, no compila suelto.

| Archivo | Qué es | Depende de |
|---|---|---|
| `Historia.tsx` | Vídeo completo con el enfoque «historia»: gancho con el juego a pantalla completa, el plano que se encoge a una miniatura entre las horas de directo, carril con desenfoque direccional (filtro SVG), barra de tiempo con marcadores y match cut de la miniatura al móvil. Importa `marca.ts`, `pulso.ts`, `pulso.json`, `Telefono.tsx` y `Telefono3D.tsx` | `@remotion/three` (por `Telefono3D`) |

`Telefono.tsx` y `Telefono3D.tsx` están en la skill motion-3d (`assets/codigo/`); `pulso.ts`, en `assets/codigo/` de esta skill. `marca.ts` y `pulso.json` son del proyecto: tus colores y fuentes, y el mapa que saca `scripts/pulso.py` de tu música.
