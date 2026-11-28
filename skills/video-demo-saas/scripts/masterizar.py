# /// script
# requires-python = ">=3.10"
# dependencies = []
# ///
"""Último paso del sonido: pegamento de bus, limitador y volumen de redes, sin volver a renderizar la imagen.

    uv run scripts/masterizar.py out/video.mp4 out/video-master.mp4
    uv run scripts/masterizar.py out/video.mp4 out/video-master.mp4 --lufs -14 --pico -1

Por qué: con los golpes en capas (sub + ataque + cuerpo + cola, y la música y el ambiente debajo) los picos se apilan
en el fotograma del drop. En «Pulso» la mezcla salía a −20,2 LUFS con el pico a +0,1 dBFS: los golpes saturaban y
el resto sonaba bajo. Un compresor suave pega las capas como un bus, el limitador se come los picos apilados y
loudnorm (dos pasadas) deja el vídeo a −14 LUFS con el pico real a −1 dBTP, que es lo que esperan Instagram y TikTok.

La imagen se copia tal cual (`-c:v copy`). Sin ffmpeg en el PATH no funciona.
"""
import argparse
import json
import re
import subprocess

BUS = "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2dB,alimiter=limit=0.84:attack=2:release=40:level=disabled"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("entrada")
    ap.add_argument("salida")
    ap.add_argument("--lufs", type=float, default=-14)
    ap.add_argument("--pico", type=float, default=-1)
    ap.add_argument("--lra", type=float, default=9)
    a = ap.parse_args()
    norma = f"loudnorm=I={a.lufs}:TP={a.pico}:LRA={a.lra}"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", a.entrada, "-af", f"{BUS},{norma}:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True, check=True)
    m = json.loads(re.findall(r"\{[^{}]*\}", r.stderr)[-1])
    medida = (f"{norma}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
              f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.entrada, "-c:v", "copy", "-af", f"{BUS},{medida}",
                    "-ar", "48000", "-c:a", "aac", "-b:a", "256k", a.salida], check=True)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", a.salida, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True, check=True)
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1]
    tp = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r.stderr)[-1]
    print(f"antes {float(m['input_i']):.1f} LUFS, pico {float(m['input_tp']):.1f} dBTP  →  después {i} LUFS, pico {tp} dBTP")


if __name__ == "__main__":
    main()
