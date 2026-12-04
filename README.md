# motion-skills

Skills de motion graphics para tu IA, en español: vídeos de producto y de marca hechos con código, con [Remotion](https://www.remotion.dev), Blender y three.js, y revisados con medidas en lugar de a ojo. Están separadas por oficio: una dirige y las otras construyen lo que se ve.

Siguen el formato abierto [Agent Skills](https://agentskills.io/specification), así que funcionan con Claude Code y con otros agentes compatibles.

> El repositorio se llamaba `video-demo-saas`, y la skill principal también: ahora es `motion-direccion`. La dirección vieja del repositorio redirige aquí.

## Skills

| Skill | Para qué |
|---|---|
| [`motion-direccion`](skills/motion-direccion/README.md) | **La que dirige.** Gancho y guion, criterio visual, la imagen colgada de la música, sonido y voz, revisión medida y formatos (reel vertical, horizontal, bucle de escaparate, réplica). Recicla una galería propia de sonidos, música y modelos. |
| [`motion-3d`](skills/motion-3d/README.md) | Objetos, escenarios, luz y cámara renderizados en Blender por scripts y compuestos en Remotion; dispositivos en three.js. |
| [`interfaces-ui`](skills/interfaces-ui/README.md) | Kit de 24 elementos de interfaz animados, cristal líquido y cifras de movimiento medidas. |

`motion-direccion` es la base: las otras dos tiran de sus scripts de medida, de su sonido y de su galería. Cada una es un plugin aparte.

## Instalación

### Claude Code, como plugin

En una sesión de Claude Code:

```
/plugin marketplace add EdwinJordanHerbas/motion-skills
/plugin install motion-direccion@edwinjordanherbas
/plugin install motion-3d@edwinjordanherbas
/plugin install interfaces-ui@edwinjordanherbas
```

O desde la terminal:

```bash
claude plugin marketplace add EdwinJordanHerbas/motion-skills
claude plugin install motion-direccion@edwinjordanherbas
claude plugin install motion-3d@edwinjordanherbas
claude plugin install interfaces-ui@edwinjordanherbas
```

Para recibir versiones nuevas: `claude plugin marketplace update edwinjordanherbas` y `claude plugin update <skill>@edwinjordanherbas`.

### Cualquier agente compatible, con `npx skills`

```bash
npx skills add EdwinJordanHerbas/motion-skills --skill motion-direccion
npx skills add EdwinJordanHerbas/motion-skills --skill motion-3d
npx skills add EdwinJordanHerbas/motion-skills --skill interfaces-ui
```

Sin `--skill`, la CLI [`skills`](https://github.com/vercel-labs/skills) te enseña todas para que elijas. También detecta tus agentes y te deja elegir dónde instalarla. Para actualizar: `npx skills update <skill>`.

Según el [escaparate oficial de Agent Skills](https://agentskills.io/clients), el formato lo admiten, entre otros, Claude Code, ChatGPT y Codex, Cursor, Gemini CLI, GitHub Copilot, VS Code y OpenCode. **Estas skills solo se han probado con Claude Code.** Si usas una con otro agente, cuéntanos cómo te fue con una lección.

### A mano

Copia la carpeta `skills/<skill>/` a la carpeta de skills de tu agente (en Claude Code, `~/.claude/skills/`).

## Requisitos

Los comunes. Cada skill dice en su README lo que necesita además.

- **Node.js**, en la versión mínima que pida Remotion ([requisitos de sistema](https://www.remotion.dev/docs/#system-requirements)). Remotion pide macOS 15 o posterior y, en Linux, glibc 2.35 o posterior.
- **Un proyecto Remotion 4.** Las skills no instalan nada en tu proyecto: te guían para hacerlo.
- **[uv](https://docs.astral.sh/uv/)** para los scripts de Python (Python 3.10 o posterior). Cada script declara sus dependencias y `uv run` las instala solas.
- **[ffmpeg](https://ffmpeg.org/download.html)** para sacar fotogramas y revisar audio.
- **Blender 4.2 o posterior** para `motion-3d`.
- **Una galería propia** fuera del repositorio, en la ruta de `MOTION_GALERIA` (ver [`motion-direccion`](skills/motion-direccion/README.md)).
- **Sonido opcional con [ElevenLabs](https://elevenlabs.io)**, con tu propia clave en la variable de entorno `ELEVENLABS_API_KEY`, nunca en archivos. El plan gratuito no permite uso comercial ([precios](https://elevenlabs.io/pricing), [términos](https://elevenlabs.io/terms-of-use)).

## Licencia de Remotion

Remotion no es software libre para todo el mundo. Según su [FAQ de licencias](https://www.remotion.dev/docs/license/faq), es gratis para particulares (también con uso comercial), para organizaciones de hasta 3 personas, para organizaciones sin ánimo de lucro y para evaluarlo. **Una empresa de 4 personas o más necesita una licencia de empresa** ([remotion.pro/license](https://remotion.pro/license)), aunque solo una persona use Remotion. Estas skills no incluyen Remotion: lo instalas tú en tu proyecto y aceptas su licencia.

## Windows, macOS y Linux

Las skills se han hecho y probado **solo en Windows**. No hay partes que funcionen solo en Windows, pero hay detalles propios de Windows:

- **Rutas cortas.** Por encima de 260 caracteres, Remotion falla en Windows si no están activadas las rutas largas. Trabaja en carpetas cercanas a la raíz.
- **La clave de ElevenLabs** se guarda con `setx ELEVENLABS_API_KEY "tu-clave"` y hay que abrir otra terminal. En macOS y Linux se usa `export`. En Windows, el script `elevenlabs.py` de cada skill también la lee del registro de usuario si la terminal se abrió antes del `setx`.

En macOS y Linux debería funcionar igual, pero está sin probar.

## Privacidad

- **Sin telemetría.** Ninguna skill envía nada a nadie por su cuenta.
- Solo llaman a ElevenLabs cuando les pides generar sonido, con tu clave.
- Al terminar un vídeo, pueden escribir en tu proyecto una lección sobre lo que falló y cómo se arregló. **Solo la comparten si dices que sí**, después de enseñarte lo que se enviaría. Ver [CONTRIBUTING.md](CONTRIBUTING.md).

## Qué hay aquí

```
skills/<skill>/        cada skill: SKILL.md, README.md, CHANGELOG.md, references/, scripts/ y assets/
.claude-plugin/        el marketplace de Claude Code: un plugin por skill
lecciones/<skill>/     lecciones aportadas por quienes usan cada skill; la plantilla, en lecciones/PLANTILLA.md
pruebas/<skill>/       encargos fijos para comparar versiones de cada skill
herramientas/          comprobar.py: enlaces, duplicados, versiones y tamaño de cada SKILL.md (corre en cada PR)
```

## Aportar

Se aceptan **lecciones**: casos reales en texto e imágenes pequeñas, sin datos de clientes. El código lo cambia solo el mantenedor y nada se fusiona solo. Todo está en [CONTRIBUTING.md](CONTRIBUTING.md).

## Licencia

[Apache-2.0](LICENSE). Puedes usar, cambiar y redistribuir las skills y sus plantillas, también en proyectos comerciales, siempre que conserves el aviso de licencia y el [`NOTICE`](NOTICE) y marques lo que cambies. Los vídeos que hagas con ellas son tuyos.

Las lecciones aportadas entran con la misma licencia ([CONTRIBUTING.md](CONTRIBUTING.md)). Remotion, three.js y ElevenLabs no vienen incluidos y tienen sus propias licencias y términos.
