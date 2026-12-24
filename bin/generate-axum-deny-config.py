#!/usr/bin/env python3
"""bin/generate-axum-deny-config.py — Write forms/<slug>/back-end-with-axum/deny.toml.

Every Axum crate shares the same `axa` 0.26 dependency pin and
therefore (near enough) the same dependency graph, so one canonical
cargo-deny policy — advisories/licenses/bans/sources — applies to all of
them verbatim. This script writes that byte-identical policy into every
form's `back-end-with-axum/deny.toml`.

Generated artefact: do not hand-edit. Idempotent — re-running with no
upstream change is a no-op (same bytes). If a crate's dependency graph
ever needs a crate-specific exception, add it here with a per-crate
comment explaining why, rather than hand-editing the file in place (the
next `--check`-clean regeneration would silently drop it).

Usage:
  bin/generate-axum-deny-config.py            # generate for every form
  bin/generate-axum-deny-config.py <slug> ... # generate only the named forms
  bin/generate-axum-deny-config.py --check    # exit non-zero if any deny.toml would change
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
FORMS_DIR = REPO_ROOT / "forms"

AXUM_DIR_NAME = "back-end-with-axum"

DENY_TOML = """\
# cargo-deny policy for this Axum crate's dependency graph.
# Identical across every form's back-end-with-axum/ crate — do not hand-tune
# per crate; regenerate via bin/generate-axum-deny-config.py if the policy
# changes.
# Run: cargo deny --all-features check
# Reference: https://embarkstudios.github.io/cargo-deny/

[advisories]
# RUSTSEC-2026-0543: chrono is unmaintained, with no safe upgrade. It is only a
# dev-dependency, reached through axa-test -> axum-test -> expect-json; the
# crates themselves use jiff. Remove this ignore when axum-test drops chrono.
ignore = ["RUSTSEC-2026-0543"]

[licenses]
# Every permissive license actually present across the corpus's dependency
# graph. Crates dual/triple-licensed under an SPDX OR expression (e.g.
# self_cell's "Apache-2.0 OR GPL-2.0-only", r-efi's "MIT OR Apache-2.0 OR
# LGPL-2.1-or-later") are satisfied via the permissive branch already listed
# here — no copyleft license needs to be (or is) allowed.
allow = [
    "0BSD",
    "Apache-2.0",
    "Apache-2.0 WITH LLVM-exception",
    "BSD-2-Clause",
    "BSD-3-Clause",
    "BSL-1.0",
    "CC0-1.0",
    "CDLA-Permissive-2.0",
    "ISC",
    "MIT",
    "MPL-2.0",
    "Unicode-3.0",
    "Unlicense",
    "Zlib",
]
confidence-threshold = 0.8

[licenses.private]
# This crate and its migration/ sub-crate are `publish = false`; skip
# license checking on unpublished workspace members.
ignore = true

[bans]
multiple-versions = "warn"
wildcards = "allow"
# spec/post-quantum-cryptography/: rustls's ring provider has no post-quantum
# key exchange, so a dependency that selects it removes the hybrid
# X25519MLKEM768 from every connection with no error. axa 0.25+ and sqlx's
# tls-rustls-aws-lc-rs use aws-lc-rs; bin/axum-axa-0-26 keeps the crate there.
deny = [
    { crate = "ring", reason = "no post-quantum key exchange; use aws-lc-rs (spec/post-quantum-cryptography/)" },
]

[sources]
unknown-registry = "warn"
unknown-git = "warn"
allow-registry = ["https://github.com/rust-lang/crates.io-index"]
"""


def target_forms(slugs: list[str]) -> list[str]:
    if slugs:
        return slugs
    return sorted(
        p.parent.parent.name
        for p in FORMS_DIR.glob(f"*/{AXUM_DIR_NAME}/Cargo.toml")
    )


def policy(manifest: Path) -> str:
    """The shared policy; a published crate also gets leave for its own licence."""
    text = manifest.read_text()
    if "\npublish = false\n" in text:
        return DENY_TOML
    name = re.search(r'^name = "(.+?)"', text, re.M).group(1)
    threshold = "confidence-threshold = 0.8\n"
    return DENY_TOML.replace(
        threshold,
        threshold
        + "# This crate is published, so its own licence is checked too.\n"
        + f'exceptions = [{{ allow = ["CC-BY-SA-4.0"], crate = "{name}" }}]\n',
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("slugs", nargs="*")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()

    slugs = target_forms(args.slugs)
    present = 0
    missing = 0
    drift = 0
    for slug in slugs:
        axum_dir = FORMS_DIR / slug / AXUM_DIR_NAME
        if not (axum_dir / "Cargo.toml").is_file():
            continue
        deny_path = axum_dir / "deny.toml"
        wanted = policy(axum_dir / "Cargo.toml")
        if args.check:
            if not deny_path.is_file():
                print(f"missing: {deny_path}")
                missing += 1
            elif deny_path.read_text() != wanted:
                print(f"drift: {deny_path}")
                drift += 1
            else:
                present += 1
        else:
            deny_path.write_text(wanted)

    if args.check:
        total = present + missing + drift
        print(
            f"axum deny.toml [CHECK]: {total} target(s), "
            f"present={present}, missing={missing}, drift={drift}"
        )
        return 1 if (missing or drift) else 0
    return 0


if __name__ == "__main__":
    sys.exit(main())
