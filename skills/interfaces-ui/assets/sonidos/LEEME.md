# Recetas de sonido

Los efectos **no vienen como audio**: los términos de ElevenLabs no permiten repartir lo generado. Aquí están las recetas para generarlos con tu cuenta:

`scripts/paquete_efectos.py` vive en la skill motion-direccion: ejecútalo desde su carpeta.

- `receta.json`: los 22 efectos que usa `Interfaces.tsx` (toques, clics, barridos, golpes, notificaciones y el aire de fondo).
- `receta-cristal.json`: 17 efectos de cristal líquido (prefijo `lg-`), para interfaces translúcidas que se deforman, se funden y refractan la luz. El tecleo se corta en 8 teclas.

```
uv run scripts/paquete_efectos.py assets/sonidos/receta.json public/ui/sfx
uv run scripts/paquete_efectos.py assets/sonidos/receta-cristal.json public/ui/sfx
```

Necesitas `ELEVENLABS_API_KEY` en una variable de entorno, un plan de pago si el vídeo es comercial, y ffmpeg. Todo queda en una caché local, así que repetir no vuelve a cobrar. Volúmenes, desfases y criba: `references/sonido.md`.

Lo que generes lo puedes usar en tus vídeos según los términos de tu plan, pero no lo publiques suelto como paquete o biblioteca de sonidos.
