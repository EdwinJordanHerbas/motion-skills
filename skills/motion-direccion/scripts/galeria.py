# /// script
# requires-python = ">=3.10"
# ///
"""Galería propia de recursos: sonidos, música, modelos, HDRI, clips e imágenes que se reciclan entre vídeos.

La galería vive FUERA del repositorio de la skill (tiene audio generado con tu cuenta y material de clientes).
Ruta: la variable MOTION_GALERIA o, si no está, ~/motion-galeria.

    uv run scripts/galeria.py iniciar                      # crea las carpetas y el índice
    uv run scripts/galeria.py buscar cristal golpe         # por palabras (nombre, etiquetas, descripción)
    uv run scripts/galeria.py buscar --tipo musica calma
    uv run scripts/galeria.py registrar public/sfx/golpe.wav --tipo efecto \
        --etiquetas golpe,sub,drop --origen elevenlabs --licencia "ElevenLabs, plan de pago" \
        --proyecto la-jugada --descripcion "golpe grave con cola larga para el drop" [--prompt "..."]
    uv run scripts/galeria.py usar golpe-sub public/mi-video/sfx [--proyecto mi-video]
    uv run scripts/galeria.py revisar                      # archivos que faltan, sin licencia o repetidos

Cada entrada del índice guarda: id, tipo, archivo, etiquetas, descripción, origen, licencia, prompt,
duración, huella (sha1) y en qué proyectos se ha usado. Registrar dos veces el mismo archivo no lo duplica.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

TIPOS = {
    "efecto": "sonidos/efectos",
    "ambiente": "sonidos/ambientes",
    "musica": "sonidos/musica",
    "voz": "sonidos/voces",
    "modelo": "modelos",
    "hdri": "hdri",
    "clip": "clips",
    "imagen": "imagenes",
    "fuente": "fuentes",
}


def raiz() -> Path:
    return Path(os.environ.get("MOTION_GALERIA") or Path.home() / "motion-galeria").expanduser()


def indice_path() -> Path:
    return raiz() / "indice.json"


def cargar() -> dict:
    p = indice_path()
    if not p.exists():
        sys.exit(f"No hay galería en {raiz()}. Créala con: uv run scripts/galeria.py iniciar")
    return json.loads(p.read_text(encoding="utf-8"))


def guardar(datos: dict) -> None:
    datos["recursos"].sort(key=lambda r: (r["tipo"], r["id"]))
    tmp = indice_path().with_suffix(".tmp")
    tmp.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(indice_path())


def plano(texto: str) -> str:
    t = unicodedata.normalize("NFKD", texto.lower())
    return "".join(c for c in t if not unicodedata.combining(c))


def slug(texto: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", plano(texto)).strip("-") or "recurso"


def huella(p: Path) -> str:
    h = hashlib.sha1()
    with p.open("rb") as f:
        for bloque in iter(lambda: f.read(1 << 20), b""):
            h.update(bloque)
    return h.hexdigest()


def duracion(p: Path) -> float | None:
    if not shutil.which("ffprobe"):
        return None
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                             capture_output=True, text=True, timeout=30).stdout.strip()
        return round(float(out), 3) if out else None
    except (ValueError, subprocess.SubprocessError):
        return None


def iniciar(_: argparse.Namespace) -> None:
    r = raiz()
    for sub in TIPOS.values():
        (r / sub).mkdir(parents=True, exist_ok=True)
    if not indice_path().exists():
        guardar({"version": 1, "nota": "Galería privada: no la subas a un repositorio público.", "recursos": []})
    print(f"Galería lista en {r}")


def registrar(a: argparse.Namespace) -> None:
    datos = cargar()
    origen = Path(a.archivo).expanduser().resolve()
    if not origen.is_file():
        sys.exit(f"No existe: {origen}")
    h = huella(origen)
    for r in datos["recursos"]:
        if r["huella"] == h:
            if a.proyecto and a.proyecto not in r["usos"]:
                r["usos"].append(a.proyecto)
                guardar(datos)
            print(f"Ya estaba como «{r['id']}» ({r['archivo']}). No se duplica.")
            return
    base = slug(a.id or origen.stem)
    ids = {r["id"] for r in datos["recursos"]}
    rid, n = base, 2
    while rid in ids:
        rid, n = f"{base}-{n}", n + 1
    destino = raiz() / TIPOS[a.tipo] / f"{rid}{origen.suffix.lower()}"
    destino.parent.mkdir(parents=True, exist_ok=True)
    if origen != destino:
        shutil.copy2(origen, destino)
    entrada = {
        "id": rid,
        "tipo": a.tipo,
        "archivo": destino.relative_to(raiz()).as_posix(),
        "etiquetas": [plano(e.strip()) for e in (a.etiquetas or "").split(",") if e.strip()],
        "descripcion": a.descripcion or "",
        "origen": a.origen,
        "licencia": a.licencia,
        "prompt": a.prompt or "",
        "duracion_s": duracion(destino),
        "huella": h,
        "alta": dt.date.today().isoformat(),
        "usos": [a.proyecto] if a.proyecto else [],
    }
    datos["recursos"].append(entrada)
    guardar(datos)
    print(f"Registrado «{rid}» en {entrada['archivo']}")


def puntuar(r: dict, palabras: list[str]) -> int:
    campos = plano(" ".join([r["id"], r["descripcion"], " ".join(r["etiquetas"]), r.get("prompt", "")]))
    return sum(3 if p in r["etiquetas"] else 1 for p in palabras if p in campos)


def buscar(a: argparse.Namespace) -> None:
    datos = cargar()
    palabras = [plano(p) for p in a.palabras]
    candidatos = [r for r in datos["recursos"] if not a.tipo or r["tipo"] == a.tipo]
    if palabras:
        candidatos = [(puntuar(r, palabras), r) for r in candidatos]
        candidatos = [r for s, r in sorted(candidatos, key=lambda x: -x[0]) if s > 0]
    if not candidatos:
        print("Nada en la galería. Genera o descarga, y después regístralo con `registrar`.")
        return
    for r in candidatos[: a.max]:
        dur = f"{r['duracion_s']:.2f} s" if r.get("duracion_s") else ""
        print(f"{r['id']:<28} {r['tipo']:<8} {dur:>8}  {', '.join(r['etiquetas'])}")
        if r["descripcion"]:
            print(f"{'':<28} {r['descripcion']}")
        print(f"{'':<28} {r['archivo']} · {r['licencia']} · usado en: {', '.join(r['usos']) or '—'}")


def usar(a: argparse.Namespace) -> None:
    datos = cargar()
    r = next((x for x in datos["recursos"] if x["id"] == a.id), None)
    if not r:
        sys.exit(f"No hay «{a.id}». Busca con: uv run scripts/galeria.py buscar <palabras>")
    origen = raiz() / r["archivo"]
    destino = Path(a.destino).expanduser()
    destino.mkdir(parents=True, exist_ok=True)
    final = destino / (a.nombre or origen.name)
    shutil.copy2(origen, final)
    proyecto = a.proyecto or destino.resolve().parent.name
    if proyecto not in r["usos"]:
        r["usos"].append(proyecto)
        guardar(datos)
    print(f"Copiado a {final}")


def revisar(_: argparse.Namespace) -> None:
    datos = cargar()
    fallos = 0
    for r in datos["recursos"]:
        if not (raiz() / r["archivo"]).exists():
            print(f"falta el archivo: {r['id']} → {r['archivo']}")
            fallos += 1
        if not r.get("licencia"):
            print(f"sin licencia: {r['id']}")
            fallos += 1
    conocidos = {r["archivo"] for r in datos["recursos"]}
    for sub in TIPOS.values():
        if not (raiz() / sub).is_dir():
            continue
        for p in (raiz() / sub).glob("*"):
            if p.is_file() and p.relative_to(raiz()).as_posix() not in conocidos:
                print(f"sin registrar: {p.relative_to(raiz()).as_posix()}")
                fallos += 1
    print(f"{len(datos['recursos'])} recursos, {fallos} avisos")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="orden", required=True)
    sub.add_parser("iniciar").set_defaults(f=iniciar)
    r = sub.add_parser("registrar")
    r.add_argument("archivo")
    r.add_argument("--tipo", required=True, choices=sorted(TIPOS))
    r.add_argument("--etiquetas", default="")
    r.add_argument("--descripcion", default="")
    r.add_argument("--origen", required=True, help="elevenlabs, pexels, poly haven, kenney, propio…")
    r.add_argument("--licencia", required=True, help="licencia y condición de uso, con enlace si lo hay")
    r.add_argument("--prompt", default="")
    r.add_argument("--proyecto", default="")
    r.add_argument("--id", default="")
    r.set_defaults(f=registrar)
    b = sub.add_parser("buscar")
    b.add_argument("palabras", nargs="*")
    b.add_argument("--tipo", choices=sorted(TIPOS))
    b.add_argument("--max", type=int, default=20)
    b.set_defaults(f=buscar)
    u = sub.add_parser("usar")
    u.add_argument("id")
    u.add_argument("destino")
    u.add_argument("--nombre", default="")
    u.add_argument("--proyecto", default="")
    u.set_defaults(f=usar)
    sub.add_parser("revisar").set_defaults(f=revisar)
    a = ap.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
