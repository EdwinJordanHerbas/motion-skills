# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "soundfile"]
# ///
"""Mapa de energía de una música, en fotogramas: golpes, compases, curva de energía y secciones.

    uv run scripts/pulso.py musica.wav public/pulso.json
    uv run scripts/pulso.py musica.wav public/pulso.json --desde 45 --hasta 435      un tramo, en fotogramas de la música
    uv run scripts/pulso.py musica.wav public/pulso.json --fps 30 --bpm 120          fuerza el tempo si el detector duda

Devuelve un JSON que lee `assets/codigo/pulso.ts`, con los fotogramas ya contados desde el principio del vídeo:

- `golpes`: el fotograma de cada golpe (beat). `compases`: el primero de cada compás de 4.
- `energia`: un valor de 0 a 1 por fotograma (volumen + graves, suavizado 0,4 s). Es la curva que mueve la imagen.
- `secciones`: `calma`, `subida`, `vacio` (el hueco antes del golpe grande), `drop` y `groove`, con su inicio y fin.
- `drop`: el fotograma del golpe grande. Ahí cambia el vídeo: más elementos, más velocidad, más capas de sonido.
- `bandas`: `graves` (< 150 Hz, el bombo y el bajo), `medios` (150 Hz-2 kHz) y `agudos` (> 4 kHz, platos y palmas),
  de 0 a 1 por fotograma y casi sin suavizar, para que cada elemento reaccione a su instrumento.
- `ataques`: los fotogramas donde pega el bombo (`graves`) y donde pegan platos o palmas (`agudos`).
- `espectro`: 12 bandas por fotograma (de 60 Hz a 10 kHz, en escala logarítmica), para barras y ondas que se mueven
  con la música de verdad.

Por qué: en los vídeos medidos el movimiento no seguía a la música (correlación movimiento/volumen −0,22 y −0,14) y
solo 3 de 10 cortes caían en un golpe. Con este mapa, cada corte, cada aparición y la velocidad de la cámara cuelgan
de la música, que es lo que hace que un motion graphic se sienta fluido.
"""
import argparse
import json

import librosa
import numpy as np


def suave(x: np.ndarray, n: int) -> np.ndarray:
    k = np.hanning(max(3, n))
    k /= k.sum()
    return np.convolve(np.pad(x, (len(k), len(k)), mode="edge"), k, "same")[len(k):-len(k)]


def norm(x: np.ndarray) -> np.ndarray:
    lo, hi = np.percentile(x, 3), np.percentile(x, 97)
    return np.clip((x - lo) / max(1e-6, hi - lo), 0, 1)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("musica")
    ap.add_argument("salida")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--desde", type=int, default=0, help="fotograma de la música que será el 0 del vídeo")
    ap.add_argument("--hasta", type=int, default=None, help="último fotograma de la música que entra")
    ap.add_argument("--bpm", type=float, default=None)
    a = ap.parse_args()

    sr = 22050
    y, _ = librosa.load(a.musica, sr=sr, mono=True)
    hop = sr // a.fps
    on = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    tempo, golpes = librosa.beat.beat_track(onset_envelope=on, sr=sr, hop_length=hop, bpm=a.bpm) if a.bpm else \
        librosa.beat.beat_track(onset_envelope=on, sr=sr, hop_length=hop)
    tempo = float(np.atleast_1d(tempo)[0])

    rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=hop)[0]
    db = 20 * np.log10(rms + 1e-6)
    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop))
    fr = librosa.fft_frequencies(sr=sr, n_fft=2048)
    graves = 20 * np.log10(S[fr < 150].sum(0) + 1e-6)
    n = min(len(db), len(graves), len(on))
    ener = suave(0.6 * norm(db[:n]) + 0.4 * norm(graves[:n]), int(0.4 * a.fps))
    ener = norm(ener)

    hasta = min(n - 1, a.hasta if a.hasta is not None else n - 1)
    rango = slice(a.desde, hasta + 1)
    e = norm(ener[rango])
    g = [int(b - a.desde) for b in golpes if a.desde <= b <= hasta]

    # drop: el mayor salto de graves desde el hueco del segundo anterior hasta el golpe, cayendo en un golpe.
    # Se mide contra el mínimo previo, no contra la media: un golpe después de un silencio pesa más que un bajo que entra.
    gr = suave(graves[:n], 4)[rango]
    salto = np.array([gr[i:i + 8].max() - gr[max(0, i - a.fps):i + 1].min() for i in range(len(gr))])
    drop = int(np.argmax(salto))
    if g:
        drop = min(g, key=lambda b: abs(b - drop))

    # vacío: el mínimo de energía en los 1,2 s antes del drop
    v0 = max(0, drop - int(1.2 * a.fps))
    vacio = v0 + int(np.argmin(e[v0:drop])) if drop > v0 else drop

    # compases: cada 4 golpes, contados desde el drop (el drop siempre es un primer tiempo)
    compases = [b for b in g if (g.index(b) - (g.index(drop) if drop in g else 0)) % 4 == 0]

    secciones = []
    if vacio > 0:
        mitad = int(vacio * 0.6)
        secciones.append({"tipo": "calma", "a": 0, "b": mitad})
        secciones.append({"tipo": "subida", "a": mitad, "b": vacio})
    secciones.append({"tipo": "vacio", "a": vacio, "b": drop})
    fin_drop = min(len(e) - 1, drop + 2 * int(60 / tempo * a.fps * 4))
    secciones.append({"tipo": "drop", "a": drop, "b": fin_drop})
    secciones.append({"tipo": "groove", "a": fin_drop, "b": len(e) - 1})

    def banda(m: np.ndarray) -> np.ndarray:
        return norm(suave(20 * np.log10(S[m].sum(0)[:n] + 1e-6), 2))[rango]

    bandas = {"graves": banda(fr < 150), "medios": banda((fr >= 150) & (fr < 2000)), "agudos": banda(fr >= 4000)}

    def picos(x: np.ndarray, umbral: float, sep: int) -> list[int]:
        d = np.r_[0, np.diff(x)]
        cand = [i for i in range(1, len(x) - 1) if d[i] > umbral and x[i] >= x[i - 1] and x[i] >= x[i + 1]]
        out_: list[int] = []
        for i in cand:
            if not out_ or i - out_[-1] >= sep:
                out_.append(i)
        return out_

    sep = max(3, int(60 / tempo * a.fps / 2) - 1)
    ataques = {"graves": picos(bandas["graves"], 0.12, sep), "agudos": picos(bandas["agudos"], 0.1, sep)}
    bordes = np.geomspace(60, 10000, 13)
    espectro = np.stack([norm(20 * np.log10(S[(fr >= lo) & (fr < hi)].sum(0)[:n] + 1e-6))[rango]
                         for lo, hi in zip(bordes[:-1], bordes[1:])], 1)

    out = {
        "fps": a.fps, "duracion": len(e), "bpm": round(tempo, 2),
        "golpe": round(60 / tempo * a.fps, 3), "drop": drop, "vacio": vacio,
        "golpes": g, "compases": compases, "secciones": secciones,
        "energia": [round(float(x), 3) for x in e],
        "bandas": {k: [round(float(x), 2) for x in v] for k, v in bandas.items()},
        "ataques": ataques,
        "espectro": [[round(float(x), 2) for x in fila] for fila in espectro],
    }
    with open(a.salida, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False)
    print(f"{tempo:.1f} bpm, {len(g)} golpes, drop en el fotograma {drop}, vacío en {vacio}, {len(e)} fotogramas")
    print(f"ataques: {len(ataques['graves'])} de bombo, {len(ataques['agudos'])} de platos o palmas")
    for s in secciones:
        print(f"  {s['tipo']:7s} {s['a']:4d} → {s['b']:4d}   energía media {e[s['a']:s['b'] + 1].mean():.2f}")


if __name__ == "__main__":
    main()
