#!/usr/bin/env python3
"""bin/back-end-with-axum/generate-axum-agents.py — back-end AGENTS.md docs.

Regenerate a form's back-end-with-axum/AGENTS.md to describe the crate as it
actually is: a Axum JSON API with a RESTful scaffold controller per domain
table (the relational per-table design), nested under src/<snake>/.

Historically many of these docs described an obsolete design — a single
`assessments` table with a JSONB `data` column and an `/api/assessments`
controller. That design no longer exists; this generator replaces such stale
docs with an accurate description derived from the crate's real controllers.

It also corrects three claims that came from the same obsolete text:

- an "Engine" section in a crate that has no engine/ directory;
- a link and a `cd` to a crate folder below back-end-with-axum/, which is itself
  the crate;
- a README (back-end-with-axum/index.md) that names an /assessments resource and
  a /dashboard the crate does not serve;
- a back-end-with-axum/spec/index.md that describes one JSONB table.

A hand-written document without that text is left alone.

Usage:
  bin/back-end-with-axum/generate-axum-agents.py <slug> ...   # named forms
  bin/back-end-with-axum/generate-axum-agents.py --stale       # every crate
                                                               # with stale docs
  bin/back-end-with-axum/generate-axum-agents.py --list-stale  # just list them
  bin/back-end-with-axum/generate-axum-agents.py --check       # fail on drift
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
FORMS_DIR = REPO_ROOT / "forms"

# Markers of the obsolete single-table JSONB design.
STALE_RE = re.compile(r"/api/assessments|Single `?assessments`? table|`data` JSONB")

ENGINE_CLAIM_RE = re.compile(
    r"`src/[a-z0-9_]+/` also carries the form-specific scoring engine.*?\n(?=\n|\Z)", re.DOTALL
)
README_CLAIM_RE = re.compile(r"The HTTP contract is `/api/[^`]+/assessments` \(list.*?consume this API\.\n", re.DOTALL)
CRATE_LINK_RE = re.compile(r"- \[`[a-z0-9_]+/`\]\((?:\./)?[a-z0-9_]+/\) — the (?:Axum )?crate")
CRATE_CD_RE = re.compile(r"^cd [a-z0-9_]+ && (?=cargo )", re.MULTILINE)
SPEC_CLAIM = "The crate exposes a single canonical resource, `assessment`"


def title_of(slug: str) -> str:
    index = FORMS_DIR / slug / "index.md"
    if index.is_file():
        m = re.search(r"^#\s+(.+?)\s*$", index.read_text(), re.MULTILINE)
        if m:
            return m.group(1)
    return slug.replace("-", " ").title()


def snake_of(slug: str) -> str:
    return slug.replace("-", "_")


def crate_dir(slug: str) -> Path:
    return FORMS_DIR / slug / "back-end-with-axum"


def entities(slug: str) -> list[str]:
    """Domain controller entity names (excluding auth), sorted for stability."""
    controllers = crate_dir(slug) / "src" / snake_of(slug) / "controllers"
    if not controllers.is_dir():
        return []
    names = [
        p.stem
        for p in controllers.glob("*.rs")
        if p.stem not in ("auth", "mod")
    ]
    return sorted(names)


def has_engine(slug: str) -> bool:
    return (crate_dir(slug) / "src" / snake_of(slug) / "engine").is_dir()


def engine_text(slug: str, up: str = "..") -> str:
    if has_engine(slug):
        return (
            f"`src/{snake_of(slug)}/engine/` is a pure Rust copy of the front-end scoring engine.\n"
            f"`tests/engine/personas_test.rs` grades every entry of `{up}/examples/personas.json`\n"
            "and compares the whole result.\n"
        )
    return (
        f"None. The front ends grade the form (`{up}/front-end-with-html/js/`,\n"
        f"`{up}/front-end-with-svelte/src/lib/`); this crate stores and serves the result.\n"
    )


def routes(slug: str) -> list[tuple[str, list[str]]]:
    """Path and methods of every operation in the document the crate serves."""
    doc = FORMS_DIR / slug / "openapi" / "combined" / "openapi.yaml"
    found: list[tuple[str, list[str]]] = []
    for line in doc.read_text().splitlines() if doc.is_file() else []:
        if m := re.match(r"  (/\S+):$", line):
            found.append((m.group(1), []))
        elif found and (m := re.match(r"    (get|post|put|patch|delete):$", line)):
            found[-1][1].append(m.group(1).upper())
        elif re.match(r"[a-z]", line) and found:
            break
    return found


def render_readme_claim(slug: str) -> str:
    return (
        f"The HTTP contract is one REST resource per table in [`../sql/`](../sql/), under\n"
        f"`/api/{slug}/`. The crate serves its OpenAPI document at\n"
        f"`/api/{slug}/openapi.yaml`\n"
        "([`../openapi/combined/openapi.yaml`](../openapi/combined/openapi.yaml)).\n"
    )


def render_spec(slug: str) -> str:
    rows = "\n".join(f"| `{path}` | {', '.join(methods)} |" for path, methods in routes(slug))
    return f"""# {title_of(slug)} — back-end-with-axum spec

JSON API contract for the `back-end-with-axum/` crate. The form's domain spec is
[`../../spec/index.md`](../../spec/index.md). The conventions every crate shares
(stack, errors, paging, limits, health routes) are in
[`AGENTS/back-end-with-axum.md`](../../../../AGENTS/back-end-with-axum.md).

## 1. Resources

The API is relational: one resource per table in [`../../sql/`](../../sql/), with
the same columns. There is no single JSONB table. Primary keys are UUIDs.

## 2. Routes

| Path | Methods |
| --- | --- |
{rows}

The crate serves the full contract, with every field, at
`/api/{slug}/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
fails when that document and the routes differ.

## 3. Wire format

- Bodies are `application/json` with camelCase keys.
- Unanswered text is an empty string. Unanswered numbers, dates and times are `null`.
- A list answers a bare array, paged by signed cursor, with no total.
- `DELETE` marks a row as deleted. Reads and updates then skip it.

## 4. Errors

Every failure answers RFC 9457 `application/problem+json`. A value the schema
refuses answers `422`, and a broken unique or foreign key answers `409`.

## 5. Engine

{engine_text(slug, '../..')}
## 6. Out of scope

HTML rendering, templates, CSS, browser JavaScript, and cookie sessions.
"""


def corrections(slug: str) -> dict[Path, str]:
    """Each document with an obsolete claim, and its corrected text."""
    found: dict[Path, str] = {}
    agents = crate_dir(slug) / "AGENTS.md"
    if agents.is_file():
        text = agents.read_text(encoding="utf-8")
        if STALE_RE.search(text):
            new = render(slug)
        else:
            new = ENGINE_CLAIM_RE.sub(lambda _: engine_text(slug), text)
            new = CRATE_LINK_RE.sub("- This directory is the Axum crate", new)
            new = CRATE_CD_RE.sub("", new)
        if new != text:
            found[agents] = new
    readme = crate_dir(slug) / "index.md"
    if readme.is_file():
        text = readme.read_text(encoding="utf-8")
        new = README_CLAIM_RE.sub(lambda _: render_readme_claim(slug), text)
        if new != text:
            new = new.replace("for the planned project layout, [spec.md](spec.md)", "for the project layout, [spec/index.md](spec/index.md)")
            found[readme] = new
    spec = crate_dir(slug) / "spec" / "index.md"
    if spec.is_file() and SPEC_CLAIM in spec.read_text(encoding="utf-8"):
        found[spec] = render_spec(slug)
    return found


def render(slug: str) -> str:
    title = title_of(slug)
    snake = snake_of(slug)
    ents = entities(slug)
    ent_lines = "\n".join(f"  - `{e}`" for e in ents)
    out = f"""# {title} — Back-end with Rust Axum (JSON API)

Pure JSON API back-end for the {title} form, built with axum, axa, sqlx,
and PostgreSQL. **No HTML rendering, no Tera templates, no HTMX, no
Alpine.js, no CSS, no Lily Design System.**

@../../../AGENTS/back-end-with-axum.md

## Layout

- This directory is the crate: `src/{snake}/` holds `app.rs`
  (wiring and route registration), `controllers/`, `models/`, `support/`, and
  `bin/main.rs`; alongside `migrations/` (plain SQL) and `tests/`. Settings come
  from the environment.
- **Relational per-table schema** mirroring [`../sql/`](../sql/): one sqlx
  model and one RESTful scaffold controller per SQL table — patients,
  clinicians, the form's own tables, and (where the form is scored) the
  grade / grade_rule / grade_flag tables. There is no single JSONB blob table.

## JSON API

A RESTful JSON resource is served per domain table under `/api/{slug}/…`, each
supporting list (`GET`), create (`POST`), and `GET` / `PUT` / `PATCH` /
`DELETE` by id. All bodies are `application/json` with camelCase keys via
`serde(rename_all = "camelCase")`. Prometheus metrics are exposed at
`/metrics`. The registered domain controllers are:

{ent_lines}

## Engine

{engine_text(slug)}
## Verify

```sh
cargo check --all-targets && cargo test
```
"""
    return out


def stale_slugs() -> list[str]:
    return [
        crate.parent.name
        for crate in sorted(FORMS_DIR.glob("*/back-end-with-axum"))
        if corrections(crate.parent.name)
    ]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("slugs", nargs="*")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--stale", action="store_true", help="regenerate every crate with stale docs")
    mode.add_argument("--check", action="store_true", help="exit non-zero for stale docs")
    mode.add_argument("--list-stale", action="store_true", help="list crates with stale docs and exit")
    args = parser.parse_args()

    if args.list_stale or args.check:
        stale = stale_slugs()
        for s in stale:
            print(s)
        return 1 if args.check and stale else 0

    slugs = args.slugs
    if args.stale:
        written = 0
        for slug in stale_slugs():
            for path, text in corrections(slug).items():
                path.write_text(text)
                written += 1
        print(f"Corrected {written} back-end document(s)")
        return 0
    if not slugs:
        print("no slugs given (use <slug>... or --stale)", file=sys.stderr)
        return 2

    for slug in slugs:
        agents = crate_dir(slug) / "AGENTS.md"
        if not agents.parent.is_dir():
            print(f"skip {slug}: no back-end-with-axum crate", file=sys.stderr)
            continue
        agents.write_text(render(slug))
    print(f"Wrote {len(slugs)} back-end AGENTS.md")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
