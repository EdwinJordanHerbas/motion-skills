# Nada aparece sin causa

**Vídeo:** motion graphic de Clipemos (29/11/2026). **Skill:** video-demo-saas 0.6.1 → 0.7.0.

## Qué pasó
El mantenedor no estaba contento con los últimos motion graphics: los elementos aparecían «cada dos por tres, pum», las transiciones eran pobres, el móvil dibujado con CSS no parecía real y el vídeo se apoyaba en el metraje en vez de en la interfaz.

## Qué se hizo
Se analizaron fotograma a fotograma cuatro motion graphics profesionales de producto (una marca de comida, una app bancaria, una app de idiomas y una plataforma de selección). Se midió la curva de cada movimiento clave con `scripts/curva.py` y tiras densas de fotogramas, y se rehicieron los cuatro con formas neutras en Remotion.

## Qué se aprendió
- En todos, **cada elemento nace del anterior**: un punto que deja un hilo y hace nacer cosas, un círculo de una retícula que se vuelve máscara, una barra que se vuelve check, un check que se vuelve tarjeta, un muro que se vuelve niebla y de la niebla sale el icono.
- **Las entradas arrancan a la máxima velocidad.** La máscara medida hace el 80 % del recorrido en el primer tercio (`bezier(0.16, 1, 0.3, 1)`). Nuestra curva de siempre, `(0.65, 0, 0.2, 1)`, arranca lenta y por eso se sentía blanda.
- **Los saltos a pantalla aceleran** (ease-in, 5-6 f) y van justo antes del corte.
- **La paleta cambia con una forma**, no con un fundido, cada 4-6 s.
- **Un solo corte seco**, en el clímax.

## Qué cambia en la skill
`references/cadenas-de-forma.md` (nuevo), `assets/codigo/Estudios.tsx` y `scripts/curva.py`. Regla nueva en el `SKILL.md`: antes de animar, escribir la cadena «nace de → se convierte en → muere en» de cada objeto.
