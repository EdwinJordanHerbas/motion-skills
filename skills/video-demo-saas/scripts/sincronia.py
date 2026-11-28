# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "soundfile", "matplotlib"]
# ///
"""¿La imagen sigue a la música? Mide un MP4 ya renderizado y dibuja volumen, golpes y movimiento en una gráfica.

    uv run scripts/sincronia.py out/video.mp4                      cifras en la terminal
    uv run scripts/sincronia.py out/video.mp4 --grafica sinc.png    y la gráfica
    uv run scripts/sincronia.py out/video.mp4 --pulso public/pulso.json   golpes de la música sola, no de la mezcla

Con `--pulso` los golpes salen del mapa de la música (más fiables: en la mezcla, los efectos confunden al detector),
y un salto también cuenta si cae en un ataque de bombo o de platos, porque los elementos escuchan a su instrumento.

Tres cifras:

- **Movimiento ↔ volumen (ventanas de 1 s)**: correlación entre cuánto cambia la imagen y cuánto suena. Por debajo de
  0,3, la imagen va por su lado: se mueve mucho cuando la música está tranquila y se para cuando empuja. Es la
  sensación de «no es fluido» aunque cada animación esté bien hecha. Objetivo: 0,5 o más.
- **Cortes en golpe**: los saltos grandes de imagen (cortes, golpes, apariciones) que caen a 1 fotograma o menos de
  un golpe de la música. Objetivo: casi todos.
- **Energía antes y después del drop**: el movimiento medio de la mitad tranquila contra la mitad movida. Si la
  música sube y la imagen no, la segunda mitad no se siente.

Referencias medidas (noviembre de 2026): dos spots hechos con la 0.4.0, −0,22 (3 de 6 cortes en golpe) y −0,15
(0 de 4); «Pulso», hecho con `pulso.py` y `assets/codigo/pulso.ts` y masterizado, +0,50 (2 de 2).
"""
import argparse
import subprocess
import tempfile

import librosa
import numpy as np


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--grafica")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--pulso", help="JSON de pulso.py: usa sus golpes")
    a = ap.parse_args()

    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-ac", "1", "-ar", "22050", t.name], check=True)
        y, sr = librosa.load(t.name, sr=22050)
    hop = sr // a.fps
    db = 20 * np.log10(librosa.feature.rms(y=y, frame_length=2048, hop_length=hop)[0] + 1e-6)
    on = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    tempo, golpes = librosa.beat.beat_track(onset_envelope=on, sr=sr, hop_length=hop)
    if a.pulso:
        import json
        with open(a.pulso, encoding="utf-8") as fh:
            mapa = json.load(fh)
        # un salto de imagen cuenta como sincronizado si cae en un golpe o en un ataque de bombo o de platos
        extra = [x for v in mapa.get("ataques", {}).values() for x in v]
        tempo, golpes = mapa["bpm"], np.array(sorted(set(mapa["golpes"]) | set(extra)))

    info = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                           "-of", "csv=p=0", a.video], capture_output=True, text=True, check=True).stdout.strip().split(",")
    w, h = int(info[0]) // 10, int(info[1]) // 10
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-vf", f"scale={w}:{h},format=gray", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    img = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(float)
    mov = np.r_[0, np.abs(np.diff(img, axis=0)).mean((1, 2))]

    n = min(len(mov), len(db))
    k = np.ones(a.fps) / a.fps
    corr = np.corrcoef(np.convolve(mov[:n], k, "same"), np.convolve(db[:n], k, "same"))[0, 1]
    umbral = np.percentile(mov[:n], 97)
    saltos = [i for i in range(1, n - 1) if mov[i] > umbral and mov[i] >= mov[i - 1] and mov[i] >= mov[i + 1]]
    dist = [int(np.min(np.abs(golpes - i))) if len(golpes) else 99 for i in saltos]
    en = sum(d <= 1 for d in dist)
    mitad = n // 2

    print(f"tempo {float(np.atleast_1d(tempo)[0]):.0f} bpm, {len(golpes)} golpes")
    print(f"movimiento ↔ volumen (1 s): {corr:+.2f}   {'bien' if corr >= 0.5 else 'flojo' if corr >= 0.3 else 'la imagen va por su lado'}")
    print(f"cortes en golpe (±1 fotograma): {en} de {len(saltos)}   distancias {dist}   en los fotogramas {saltos}")
    print(f"movimiento medio: 1.ª mitad {mov[:mitad].mean():.2f}, 2.ª mitad {mov[mitad:n].mean():.2f}")

    if a.grafica:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        t = np.arange(n) / a.fps
        fig, ax = plt.subplots(2, 1, figsize=(12, 5), sharex=True)
        ax[0].plot(t, db[:n], c="#ff4f00")
        ax[0].set_ylabel("volumen (dB)")
        ax[1].plot(t, mov[:n], c="#11100e")
        ax[1].set_ylabel("movimiento")
        for g in golpes:
            for x in ax:
                x.axvline(g / a.fps, c="#999", lw=0.5, alpha=0.5)
        for s in saltos:
            ax[1].plot(s / a.fps, mov[s], "o", c="#19c39c" if min(np.abs(golpes - s)) <= 1 else "#e5372a")
        ax[1].set_xlabel("segundos (líneas grises: golpes; puntos: cortes, verde en golpe, rojo fuera)")
        fig.suptitle(f"{a.video}  ·  movimiento ↔ volumen {corr:+.2f}  ·  cortes en golpe {en}/{len(saltos)}")
        fig.tight_layout()
        fig.savefig(a.grafica, dpi=90)


if __name__ == "__main__":
    main()
