# /// script
# requires-python = ">=3.10"
# ///
"""Comprueba que la colección de skills sigue bien ordenada.

    uv run herramientas/comprobar.py            # informe; sale con 1 si hay errores

Errores (rompen):
  - SKILL.md sin name, description o metadata.version, o con un name distinto de su carpeta.
  - Descripción de más de 1024 caracteres (límite del formato Agent Skills).
  - Un archivo citado (`algo.md`, scripts/x.py, assets/...) que no existe en ninguna skill.
  - Un archivo citado que solo existe en otra skill que no está en `metadata.usa` ni nombrada en esa línea.
  - El mismo archivo (mismo nombre y mismo contenido) en dos skills.
  - Una skill que no está en .claude-plugin/marketplace.json, o una versión distinta allí.
Avisos (no rompen):
  - SKILL.md de más de 150 líneas o descripción de más de 700 caracteres: es hora de adelgazar.
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SKILLS = RAIZ / "skills"
EXT = r"(?:md|py|tsx|ts|json)"
CITA = re.compile(rf"(?:`([A-Za-z0-9_./-]+\.{EXT})`|((?:references|scripts|assets)/[A-Za-z0-9_./-]+\.{EXT}))")
IGNORAR = {"SKILL.md", "README.md", "CHANGELOG.md", "CLAUDE.md", "AGENTS.md", "LEEME.md", "leccion.md",
           "package.json", "tsconfig.json", "remotion.config.ts", "Root.tsx", "index.ts", "informe.json",
           "marca.ts", "pulso.json", "indice.json", "PLANTILLA.md", "CONTRIBUTING.md", "LICENSE.md",
           # archivos que se crean en el proyecto del usuario, no en la skill
           "LICENCIAS.md", "explica.json", "gusto.md"}
# Pendientes conocidos: citados por una referencia, pero el código solo existe fuera del repo.
PENDIENTES = {"tiempos.ts", "capa.ts"}


def frontmatter(texto: str) -> dict[str, str]:
    m = re.match(r"---\n(.*?)\n---", texto, re.S)
    datos: dict[str, str] = {}
    if not m:
        return datos
    for linea in m.group(1).splitlines():
        if ":" in linea and not linea.startswith(" "):
            k, v = linea.split(":", 1)
            datos[k.strip()] = v.strip().strip('"')
        elif linea.strip().startswith(("version:", "usa:")):
            k, v = linea.strip().split(":", 1)
            datos[k] = v.strip().strip('"')
    return datos


def main() -> int:
    errores: list[str] = []
    avisos: list[str] = []
    skills = sorted(p for p in SKILLS.iterdir() if (p / "SKILL.md").exists())
    nombres = {s.name for s in skills}
    archivos = {s.name: {p.name for p in s.rglob("*") if p.is_file()} for s in skills}
    marketplace = json.loads((RAIZ / ".claude-plugin/marketplace.json").read_text(encoding="utf-8"))
    plugins = {p["name"]: p for p in marketplace["plugins"]}

    usa = {s.name: {u.strip() for u in frontmatter((s / "SKILL.md").read_text(encoding="utf-8")).get("usa", "").split(",") if u.strip()} for s in skills}
    for s in skills:
        texto = (s / "SKILL.md").read_text(encoding="utf-8")
        fm = frontmatter(texto)
        for u in usa[s.name]:
            if u not in nombres:
                errores.append(f"{s.name}/SKILL.md: metadata.usa nombra «{u}», que no existe")
        if fm.get("name") != s.name:
            errores.append(f"{s.name}/SKILL.md: name «{fm.get('name')}» no coincide con la carpeta")
        desc = fm.get("description", "")
        if not desc:
            errores.append(f"{s.name}/SKILL.md: falta description")
        elif len(desc) > 1024:
            errores.append(f"{s.name}/SKILL.md: la descripción tiene {len(desc)} caracteres (máximo 1024)")
        elif len(desc) > 700:
            avisos.append(f"{s.name}/SKILL.md: descripción de {len(desc)} caracteres; recórtala antes de que llegue a 1024")
        if "version" not in fm:
            errores.append(f"{s.name}/SKILL.md: falta metadata.version")
        lineas = texto.count("\n") + 1
        if lineas > 150:
            avisos.append(f"{s.name}/SKILL.md: {lineas} líneas; el índice debería quedarse por debajo de 150")
        plugin = plugins.get(s.name)
        if not plugin:
            errores.append(f"{s.name}: no está en .claude-plugin/marketplace.json")
        elif plugin.get("version") != fm.get("version"):
            errores.append(f"{s.name}: versión {fm.get('version')} en SKILL.md y {plugin.get('version')} en marketplace.json")

        for f in s.rglob("*"):
            if not f.is_file() or f.suffix not in {".md", ".py", ".tsx", ".ts"} or f.name == "CHANGELOG.md":
                continue
            for n, linea in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
                for m in CITA.finditer(linea):
                    ruta = m.group(1) or m.group(2)
                    base = ruta.rsplit("/", 1)[-1]
                    if base in IGNORAR or "<" in ruta or "*" in ruta:
                        continue
                    if base in PENDIENTES:
                        avisos.append(f"{f.relative_to(RAIZ)}:{n}: {base} sigue fuera del repo (pendiente de rescatar)")
                        continue
                    if base in archivos[s.name]:
                        if m.group(2) and "/" in ruta and not (s / ruta).exists() and not any(d in linea for d in nombres - {s.name}):
                            rel = sorted(p.relative_to(s).as_posix() for p in s.rglob(base))
                            errores.append(f"{f.relative_to(RAIZ)}:{n}: la ruta {ruta} ya no existe; ahora está en {', '.join(rel)}")
                        continue
                    duenas = [o for o in nombres if base in archivos[o]]
                    sitio = f"{f.relative_to(RAIZ)}:{n}"
                    if not duenas:
                        errores.append(f"{sitio}: cita {ruta}, que no existe en ninguna skill")
                    elif not any(d in linea or d in usa[s.name] for d in duenas):
                        errores.append(f"{sitio}: cita {ruta}, que vive en {', '.join(duenas)}; nombra la skill en esa línea o añádela a metadata.usa")

    huellas: dict[tuple[str, str], list[str]] = {}
    for s in skills:
        for f in s.rglob("*"):
            if f.is_file() and f.name not in {"SKILL.md", "README.md", "CHANGELOG.md", "leccion.md", "LEEME.md"}:
                h = hashlib.sha1(f.read_bytes().replace(b"\r\n", b"\n")).hexdigest()
                huellas.setdefault((f.name, h), []).append(s.name)
    for (nombre, _), donde in huellas.items():
        if len(donde) > 1:
            errores.append(f"{nombre} está repetido en {', '.join(donde)}: déjalo en una sola skill")

    for p in plugins:
        if p not in nombres:
            errores.append(f"marketplace.json lista «{p}», que no tiene carpeta en skills/")

    for a in avisos:
        print(f"aviso: {a}")
    for e in errores:
        print(f"ERROR: {e}")
    print(f"{len(skills)} skills, {len(errores)} errores, {len(avisos)} avisos")
    return 1 if errores else 0


if __name__ == "__main__":
    sys.exit(main())
