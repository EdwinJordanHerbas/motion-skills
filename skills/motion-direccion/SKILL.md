---
name: motion-direccion
description: Método para dirigir motion graphics profesionales con Remotion, de la idea al MP4. Gancho y guion, criterio visual, imagen colgada de la música, sonido y voz, revisión medida y formatos (reel vertical, horizontal, bucle para pantalla de escaparate, réplica de una referencia). Recicla una galería propia de sonidos, música y modelos. Úsala cuando pidan un vídeo, anuncio, reel, short, intro, motion graphic o demo animada de un producto o negocio, aunque no digan «Remotion», y para revisar uno o hacer solo su sonido.
license: Apache-2.0
compatibility: Proyecto Remotion 4, Node.js, uv (Python 3.10+) y ffmpeg. ElevenLabs es opcional y necesita una clave propia. Probado solo en Windows.
metadata:
  version: "0.9.0"
  usa: "motion-3d, interfaces-ui"
---

# Dirección de motion graphics

Esta skill decide **qué se cuenta y cómo**. Un vídeo así engancha en el primer segundo, cuenta algo (no enumera funciones), se entiende sin sonido y respira con la música. Lo que se ve dentro lo construyen dos skills hermanas, que se cargan solo en los planos que las necesitan:

| Si el plano lleva… | Carga |
|---|---|
| objetos, escenarios, dispositivos o móviles que tienen que parecer reales | **motion-3d** (Blender por scripts + Remotion, o three.js) |
| controles de interfaz, cristal líquido o un muestrario de componentes | **interfaces-ui** |

Las hermanas se instalan junto a esta (en Claude Code, `~/.claude/skills/<nombre>/`). Sus archivos se citan con el nombre de la skill delante.

## Antes de empezar

1. **Lee `references/gusto.md`.** Es lo que el usuario ha aprobado y rechazado, con fecha. Manda sobre cualquier otra regla de estilo.
2. **Elige la ficha de formato** en `references/formatos/` y léela: cambia reglas (zona segura, duración, bucle, sonido).
3. **Mira la galería** (`references/galeria.md`): antes de generar o descargar un sonido, una música o un modelo, busca si ya existe.

## Lee cada referencia solo cuando llegues a su paso

| Paso | Lee |
|---|---|
| Guion por actos, gancho, `timeline.json`, animación colgada de la voz | `references/estructura.md` |
| **Criterio visual**: índice único y revisión de 8 preguntas; el detalle está en `references/criterio/` | `references/criterio.md` |
| Recursos con licencia (fotos, vídeo real, gameplay, modelos), registro y montaje en capas | `references/recursos.md` |
| Ritmo: la imagen colgada de la música, golpes en capas, masterizado | `references/ritmo.md` |
| Efectos, sonido inmersivo, música, mezcla y silencios | `references/sonido.md` |
| Voz: elección, tono por escena, marcas en español, colocación | `references/voz.md` |
| Galería propia: buscar, registrar y reciclar | `references/galeria.md` |
| Render, medidas, hojas de contacto y fallos ya vistos | `references/revision.md` |
| Nutrir las skills al terminar: qué va dónde | `references/nutrir.md` |

## Innegociables

1. **Engancha y cuenta algo.** El primer segundo ya se mueve y plantea algo (un problema, una promesa, una pérdida). Enumerar funciones no es un guion.
2. **Datos reales.** Pantallas, textos, precios y flujos salen del producto real. Nada inventado; un dato de ejemplo lleva el sello «Ejemplo». Antes de escribir textos, lee las instrucciones del proyecto (`CLAUDE.md`, `AGENTS.md`): suelen vetar palabras, marcas o plataformas. El logo del cliente va siempre tal cual.
3. **Se entiende en silencio.** Cada paso se ve y lo cuenta un rótulo. La voz es apoyo y puede no haberla.
4. **Sin aire muerto.** Ningún tramo de 0,3 s baja de −29 LUFS momentáneos (salvo formatos sin sonido, ver su ficha). Todo lo que aparece suena.
5. **Nada aparece sin causa.** Antes de animar, una línea por objeto: «nace de → se convierte en → muere en». Entradas a máxima velocidad (expo-out), saltos que aceleran hacia el corte, paleta que cambia con una forma. Un solo corte seco por vídeo, en el clímax (`references/criterio/cadenas-de-forma.md`).
6. **La imagen cuelga de la música.** Mapa de la música con `scripts/pulso.py` antes de animar; `scripts/sincronia.py` al final (objetivo ≥ 0,5 y cortes en golpe).
7. **La animación cuelga de algo.** Con voz, `fotograma de una palabra + n`; sin voz, constantes del guion encadenadas (`GIRO = ASOMBRO + 8`). Nunca números sueltos.
8. **Determinista.** Todo es función pura del fotograma: nada de `Math.random()`, `Date` ni estado entre fotogramas.
9. **Un foco cada vez.** El rótulo entra con la escena quieta, junto a su objeto; lo nuevo nace donde ya está la mirada (`references/criterio/atencion-ojo.md`).
10. **Lo real se renderiza o se filma, no se dibuja.** Un objeto que tiene que parecer real sale de un render 3D (motion-3d), de metraje real o de una imagen generada que encaje; con CSS solo texto, interfaz plana y transiciones.
11. **Primero la elegancia, después la fidelidad.** La interfaz real es materia prima: una pieza cada vez, grande y sola (`references/criterio/solidez-visual.md`).
12. **Nada cortado ni fantasma.** Un objeto entra entero y gira sobre su centro; se funde como imagen completa. Revisa los primeros fotogramas de cada entrada.
13. **Sin logotipos ajenos.** Redes y servicios, en texto plano o con iconos universales.
14. **Seguridad.** La clave de ElevenLabs solo en `ELEVENLABS_API_KEY`. No publiques, compres ni gastes créditos sin decir cuánto y esperar un sí. Al publicar, el vídeo se marca como hecho con IA.
15. **Nada sale sin un sí.** Las lecciones se guardan en local y solo se comparten con un sí explícito.

## Flujo

1. **Brief y gusto.** Reúne fuentes reales, lee `gusto.md` y la ficha de formato. Lo único obligatorio es que se entienda qué es el producto; a partir de ahí, libertad (colores, guion), salvo el logo.
2. **Guion con gancho** por actos (`references/estructura.md`). Enséñalo antes de construir.
3. **Música y voz primero.** Fijan los fotogramas. Busca en la galería antes de generar.
4. **Imagen.** Planos 3D con motion-3d, interfaces con interfaces-ui, metraje real con `references/recursos.md`. Todo compuesto en Remotion con el mismo acabado.
5. **Sonido y ritmo** (`references/ritmo.md`, `references/sonido.md`), masterizado y sincronía.
6. **Revisión medida** (`references/revision.md`) y la revisión de criterio (`references/criterio.md`). Arregla y entrega pronto.
7. **Entrega.** MP4 con su volumen, pico y duración; di qué se midió y qué solo puede juzgar el usuario.
8. **Nutrir** (`references/nutrir.md`): lo aprendido a su sitio, lo nuevo de la galería registrado, `gusto.md` al día con lo que el usuario dijo. Sin este paso el vídeo no está terminado.

## Lo que hay aquí

```
references/            los pasos de arriba; criterio/ con el detalle y formatos/ con las fichas
scripts/               medir y generar: pulso, capas, masterizar, sincronia, elevenlabs, paquete_efectos,
                       nivelar_musica, medir, silencios, picos, desfases, zonas, caja, huecos, parpadeo,
                       anchos, fotogramas, referencia, curva, empalme, claridad, vocal_e, cortar_teclas, galeria
assets/codigo/         pulso.ts (la imagen lee la música), sonido-inmersivo.tsx, Destello.tsx (luz de lente)
assets/ejemplos/       vídeos completos para leer y adaptar: historia/, estudios/ y tu-marca/ (la plantilla de la 0.1, histórica)
assets/sonidos/        receta.json: 41 efectos para generar con tu clave
assets/galeria/        índice de ejemplo de la galería
assets/leccion.md      plantilla de lección
```

Los scripts se ejecutan con `uv run scripts/<script>.py`; cada uno declara sus dependencias. `scripts/LEEME.md` dice qué hace cada uno.

## Proyecto nuevo

- **Remotion 4.** En `remotion.config.ts`, `Config.setChromiumOpenGlRenderer('angle')` si hay 3D. En Windows, rutas cortas: por encima de 260 caracteres Remotion falla.
- **Galería:** `MOTION_GALERIA` apuntando a la carpeta del usuario; si no existe, `uv run scripts/galeria.py iniciar`.
- **Efectos que falten en la galería:** `uv run scripts/paquete_efectos.py assets/sonidos/receta.json public/<proyecto>/sfx --solo <nombres>`, con permiso, y después se registran.

## Cómo trabajar con el usuario

- Responde en su idioma, directo, con una recomendación y no con un menú.
- Avisa en una línea cuando algo vaya a tardar (render, generación).
- Cuando diga que algo «se ve IA», «no engancha» o «no está conectado», busca la causa en los fotogramas o en la medida antes de tocar nada, y explícala en una frase.
- Cada crítica suya es un dato para `gusto.md`: apúntala ese mismo día.
