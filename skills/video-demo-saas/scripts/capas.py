# /// script
# requires-python = ">=3.10"
# dependencies = []
# ///
"""Saca capas de un efecto con ffmpeg, para montar golpes y transiciones en capas en vez de un sonido suelto.

    uv run scripts/capas.py public/sfx/golpe.wav public/capas            golpe-sub, golpe-ataque, golpe-cola, golpe-inverso
    uv run scripts/capas.py public/sfx/magia.wav public/capas --solo inverso
    uv run scripts/capas.py public/sfx/golpe.wav public/capas --tono -5   el sub, 5 semitonos más grave (por defecto -7)

Las cuatro capas, por la anatomía de un golpe de cine (una capa manda los graves, otra el ataque, otra la cola):

- `sub`: filtro de paso bajo a 140 Hz y bajado de tono. Da el peso. Siempre en mono.
- `ataque`: paso alto a 2,5 kHz y solo los primeros 120 ms. Es el «clic» que se nota en el móvil sin cascos.
- `cola`: el efecto con reverberación larga (eco múltiple) y fundido de 1,2 s. Da el espacio.
- `inverso`: el efecto al revés, para que una succión termine justo en el corte. Su final es su pico: colócalo en
  `corte - duración`.

Se colocan con el transitorio alineado (mismo fotograma) y la que manda va 6-10 dB por encima de las otras.
Sin ffmpeg en el PATH no funciona.
"""
import argparse
import json
import pathlib
import subprocess

FILTROS = {
    "sub": lambda t: f"asetrate=44100*{2 ** (t / 12):.5f},aresample=44100,lowpass=f=140,lowpass=f=140,pan=mono|c0=0.5*c0+0.5*c1,volume=6dB",
    "ataque": lambda t: "highpass=f=2500,highpass=f=2500,atrim=0:0.12,afade=t=out:st=0.06:d=0.06,volume=3dB",
    "cola": lambda t: "apad=pad_dur=1.6,aecho=0.8:0.85:60|120|240|480:0.5|0.4|0.3|0.2,lowpass=f=6000,afade=t=in:d=0.02,afade=t=out:st=0.6:d=1.2,volume=-4dB",
    "inverso": lambda t: "areverse,afade=t=in:d=0.25",
}


def dur(p: pathlib.Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(p)],
                       capture_output=True, text=True, check=True)
    return float(json.loads(r.stdout)["format"]["duration"])


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("efecto")
    ap.add_argument("carpeta")
    ap.add_argument("--solo", default=",".join(FILTROS), help="capas separadas por comas")
    ap.add_argument("--tono", type=float, default=-7, help="semitonos del sub")
    a = ap.parse_args()
    src = pathlib.Path(a.efecto)
    out = pathlib.Path(a.carpeta)
    out.mkdir(parents=True, exist_ok=True)
    for capa in a.solo.split(","):
        dst = out / f"{src.stem}-{capa}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", FILTROS[capa](a.tono),
                        "-ar", "48000", "-ac", "2", str(dst)], check=True)
        print(f"{dst}  {dur(dst):.2f} s  ({dur(dst) * 30:.0f} fotogramas a 30 fps)")


if __name__ == "__main__":
    main()
