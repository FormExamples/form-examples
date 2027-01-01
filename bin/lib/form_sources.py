#!/usr/bin/env python3
"""Check that a form's source code is there, for bin/test-form.

bin/lib/form_sources.py <form directory>

The other structure checks ask whether the documents exist, so they passed with
the scripts, the Svelte sources and the Rust sources deleted. This follows each
front end and the crate from their entry points: every script a page loads,
every module a source file imports and every Rust module declared must be a
non-empty file. It builds and runs nothing.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

SCRIPT_SRC = re.compile(r'<script\b[^>]*?\bsrc="(?!https?:|//)([^"?#]+)"')
IMPORT = re.compile(
    r"""(?:^\s*(?:import|export)\b[^'";]*?\bfrom\s*|^\s*import\s*|\bimport\(\s*)['"]((?:\.{1,2}/|[#$]lib/)[^'"]+)['"]""",
    re.M,
)
COMMENT = re.compile(r"/\*.*?\*/|^\s*//[^\n]*|<!--.*?-->", re.S | re.M)
MODULE = re.compile(r"^\s*(?:pub(?:\([^)]*\))?\s+)?mod\s+(\w+)\s*;", re.M)


def present(path: Path) -> bool:
    return path.is_file() and path.stat().st_size > 0


def resolve(source: Path, target: str, lib: Path) -> bool:
    if target.startswith(("#lib/", "$lib/")):
        base = lib / target[5:]
    else:
        base = source.parent / target
    base = Path(str(base).split("?")[0])
    tries = [base, base.with_name(base.name + ".ts"), base.with_name(base.name + ".js"), base / "index.ts", base / "index.js"]
    if base.suffix == ".js":
        tries.append(base.with_suffix(".ts"))
    # SvelteKit writes the route types beside each route.
    return base.name in ("$types", "$types.js") or any(present(candidate) for candidate in tries)


def imports(source: Path, lib: Path, errors: list[str]) -> None:
    for target in IMPORT.findall(COMMENT.sub("", source.read_text(errors="replace"))):
        if not resolve(source, target, lib):
            errors.append(f"{source}: imports a missing file: {target}")


def html(front: Path, errors: list[str]) -> None:
    for name in ("index.html", "dashboard.html"):
        page = front / name
        if not present(page):
            errors.append(f"File should have size: {page}")
            continue
        scripts = SCRIPT_SRC.findall(COMMENT.sub("", page.read_text(errors="replace")))
        for script in scripts:
            if not present(front / script):
                errors.append(f"{page}: loads a missing script: {script}")
    for source in (front / "js").rglob("*.js"):
        imports(source, front / "js", errors)


def svelte(front: Path, errors: list[str]) -> None:
    for required in ("package.json", "src/app.html"):
        if not present(front / required):
            errors.append(f"File should have size: {front / required}")
    src = front / "src"
    if not any(page for page in (src / "routes").rglob("+page.svelte") if page.parent != src / "routes"):
        errors.append(f"No page under {src / 'routes'}")
    for source in src.rglob("*"):
        if source.suffix in (".svelte", ".ts", ".js") and source.is_file():
            imports(source, src / "lib", errors)


def crate(directory: Path, errors: list[str]) -> None:
    if not present(directory / "Cargo.toml"):
        errors.append(f"File should have size: {directory / 'Cargo.toml'}")
    apps = list((directory / "src").glob("*/app.rs"))
    if len(apps) != 1:
        errors.append(f"{directory}: expected one src/<form>/app.rs")
        return
    if not list((apps[0].parent / "controllers").glob("*.rs")):
        errors.append(f"{apps[0].parent}: no controllers")
    if not list((directory / "migrations").glob("*.up.sql")):
        errors.append(f"{directory}: no migrations")
    for source in list((directory / "src").rglob("*.rs")) + list((directory / "tests").rglob("*.rs")):
        # main.rs, lib.rs and mod.rs look beside themselves; other files, below.
        here = source.parent if source.name in ("main.rs", "lib.rs", "mod.rs", "app.rs") else source.parent / source.stem
        for module in MODULE.findall(COMMENT.sub("", source.read_text(errors="replace"))):
            tries = [here / f"{module}.rs", here / module / "mod.rs"]
            if source.name == "app.rs":
                tries += [source.parent / f"{module}.rs"]
            # An empty module is fine among the tests; an empty source file is not.
            usable = Path.is_file if "tests" in source.relative_to(directory).parts else present
            if not any(usable(candidate) for candidate in tries):
                errors.append(f"{source}: declares a missing module: {module}")


def main() -> int:
    form = Path(sys.argv[1])
    errors: list[str] = []
    if not list((form / "sql").glob("[0-9]*_create_table_*.sql")):
        errors.append(f"No table migrations in {form / 'sql'}")
    html(form / "front-end-with-html", errors)
    svelte(form / "front-end-with-svelte", errors)
    crate(form / "back-end-with-axum", errors)
    for error in errors:
        print(f"Error: {error}", file=sys.stderr)
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
