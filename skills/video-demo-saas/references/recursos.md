# Recursos de calidad: de la referencia al plano montado

Los vídeos de estudio no lo dibujan todo en código. Parten de **imágenes y vídeos ya hechos y de calidad** (fotos, texturas, destellos, humo, polvo, objetos recortados) y los animan en capas. Dibujar en código sirve para la interfaz, los rótulos y lo que tiene que moverse con precisión. Para la materia (luz, ambiente, texturas, objetos reales), un recurso bueno gana siempre.

## El flujo, en cinco pasos

### 1. Referencia: Pinterest, Dribbble y Behance solo inspiran

Sirven para el tablero de referencias: paleta, composición, tipo de luz, cómo entra cada elemento. **No son recursos**: un pin no trae licencia y la imagen es de su autor. Se guardan los enlaces, se analizan (`scripts/referencia.py` si es un vídeo) y se apunta qué se quiere copiar del *cómo*: «foto oscura con luz de neón de lado», «objeto recortado que entra desenfocado», «grano y polvo por delante».

### 2. Recurso con licencia que permita uso comercial

Por orden de preferencia:

1. **Material del propio producto o del usuario**: capturas, fotos suyas, su logo. Es lo que más vende y no tiene dudas de licencia.
2. **Bancos gratuitos con uso comercial**: Unsplash (solo «Gratis», nunca `plus.unsplash.com`) y Pexels para fotos; Pexels y Mixkit también para vídeo. Antes de bajar nada, mira la licencia en la página de la foto.
3. **Packs de pago** (destellos, humo, partículas o polvo con alfa): los compra el usuario, nunca el agente.
4. **Generados a partir de la referencia** con Kling o Higgsfield: la referencia se usa como estilo, no se copia. Cuestan créditos: di cuánto antes y espera un sí. Una toma, no variantes.

Sin logotipos de marcas en el recurso (consolas, tarjetas gráficas, personajes): descártalo aunque sea bonito.

**Cómo se baja.** Unsplash tiene una comprobación anti-bots y su CDN puede estar bloqueado desde la nube. Se busca con el navegador del usuario (Claude in Chrome) y se monta una hoja de candidatas en la propia página para elegir. Una vez elegida, se descarga **en el ordenador del usuario y con su permiso** (en «Pulso v2»: `fetch` del CDN en la propia pestaña de Unsplash y un enlace con `download`, una foto cada vez, porque Chrome bloquea la segunda descarga seguida) (qué archivo, de dónde y cuánto pesa), por ejemplo con `curl` en una sesión en su equipo, a `public/<proyecto>/fondos/`. El tamaño: 2.600 px de alto para un vídeo de 1.920.

### 3. Registro de licencias

Cada recurso se apunta en `public/<proyecto>/recursos/LICENCIAS.md`: archivo, página de origen, autor, licencia y fecha. Si un día alguien pregunta, la respuesta está ahí.

### 4. Preparar el recurso

| Qué | Cómo |
|---|---|
| Recortar un objeto | Quitar el fondo y guardarlo en PNG con alfa. Se puede hacer con una herramienta local o con la función de quitar fondo de Canva o Higgsfield, pero avisa antes de subir nada a un servicio |
| Efectos de luz sobre negro (destellos, chispas, polvo) | Sin recortar: van encima con `mixBlendMode: 'screen'`, y el negro desaparece |
| Efectos con alfa | WebM VP9 con alfa con `<OffthreadVideo transparent>`. Fabricarlos: una composición con fondo transparente, `--codec=vp9 --pixel-format=yuva420p --image-format=png` |
| Llevarlo a la paleta de la marca | `filter: saturate() hue-rotate() brightness()` o una capa de color con `mixBlendMode: 'color'` u `'overlay'` encima de la foto. Una foto que no comparte la luz del resto canta |
| Profundidad | Una foto se parte en planos (fondo, medio, delante) o se combina con objetos recortados. Cada plano se mueve un porcentaje distinto de la cámara |

### 5. Montarlo vivo y en ritmo

Un recurso quieto parece un póster. Lo que lo hace parecer de estudio:

- **Paralaje**: el fondo se mueve un 25-30 % de lo que se mueve la cámara, lo de delante un 120-140 %. Escala ≥ 1,12 para que no se vean los bordes.
- **Foco**: entra desenfocado (`blur` 16-22) y se enfoca en el golpe, o al revés en el vacío antes del drop.
- **Respira con la música** (`references/ritmo.md`): el brillo del fondo con los graves y el polvo de delante con los platos.
- **Luz que cruza**: un destello con alfa en cada primer tiempo del compás, pequeño y suave. El grande se guarda para el drop.
- **Grano por encima de todo**, también de las fotos, para que todo parezca rodado con la misma cámara.
