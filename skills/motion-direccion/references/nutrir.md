# Nutrir las skills: qué va dónde

Un vídeo no está terminado hasta que lo aprendido está en su sitio. Este paso evita lo que pasaba antes: lecciones repartidas, copias que no coinciden y sonidos que se generaban otra vez.

## Al terminar cada vídeo (o cada ronda de cambios)

Recorre esta tabla de arriba abajo. Cada fila es una pregunta; si la respuesta es sí, se escribe en ese sitio y en ningún otro.

| ¿Qué ha pasado? | Dónde se escribe | Cómo |
|---|---|---|
| El usuario aprobó o rechazó algo, o dio una opinión de estilo | `references/gusto.md` de esta skill (o el `gusto.md` del proyecto si es otra persona) | Una fila con fecha, formato y su frase. Sin nombres de clientes |
| Un sonido, una música, un modelo o un clip nuevo quedó en el vídeo final | La galería (`galeria.md`) | `uv run scripts/galeria.py registrar …` con licencia y etiquetas |
| Algo falló y se arregló | Una lección en local (`lecciones.md`) | `assets/leccion.md` en `lecciones/<AAAA-MM-DD>-<tema>/` del proyecto |
| La lección se repite o vale para cualquier vídeo | La referencia del oficio que toca (tabla de abajo) | Una regla con su porqué y su cifra; la lección se cita |
| Apareció un formato nuevo (otra pantalla, otra duración, otro uso) | `references/formatos/<formato>.md` | Copia la ficha más parecida y cambia lo que difiere |
| Un script o una pieza de código nueva sirve para más vídeos | `scripts/` o `assets/codigo/` del oficio que toca | Con su línea en el `LEEME.md` de esa carpeta |
| Se cambió algo de una skill | Su `CHANGELOG.md` y `metadata.version` | Versión nueva y una línea de por qué |

## Qué oficio es cada cosa

| Si trata de… | Va a |
|---|---|
| guion, gancho, criterio, ritmo, sonido, voz, revisión, formatos, galería | **motion-direccion** |
| Blender, three.js, luz, cámara, materiales, dispositivos, imágenes generadas para personas y objetos | **motion-3d** |
| controles de interfaz, cristal líquido, movimiento medido de UI, estilo premium | **interfaces-ui** |

Una skill nueva solo cuando un oficio tenga sus propias herramientas y más de 4 o 5 referencias, o sirva fuera de los vídeos. Nunca una skill por cliente o por proyecto: eso va en la carpeta del proyecto.

## Una sola copia de cada skill

- La fuente de verdad es el repositorio (`skills/<nombre>/`). La copia instalada se actualiza desde ahí, nunca al revés.
- Si se ha tocado la copia instalada a mano, lo primero en la sesión siguiente es pasar esos cambios al repositorio.
- Antes de proponer un commit, `uv run herramientas/comprobar.py` desde la raíz del repositorio: avisa de enlaces rotos, archivos repetidos entre skills, versiones que no coinciden y un `SKILL.md` que engorda.

## Que el índice no engorde

- `SKILL.md` es un índice: reglas que no cambian y «para esto, lee aquello». Por debajo de 150 líneas y con la descripción por debajo de 700 caracteres.
- Una regla nueva entra en su referencia, no en `SKILL.md`, salvo que sea innegociable para todos los vídeos.
- Si una referencia pasa de unas 3.000 palabras, se parte por temas dentro de su carpeta.
