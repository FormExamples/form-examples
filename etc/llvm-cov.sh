#!/usr/bin/env bash
# Shared cargo-llvm-cov settings for every forms/<slug>/back-end-with-axum crate.
# Needs the crate's scratch Postgres: export DB_URL first.
#   cd forms/<slug>/back-end-with-axum
#   ../../../etc/llvm-cov.sh
# Prints the summary to stdout and writes a JSON report to
# target/llvm-cov/coverage.json. Extra arguments pass through to `cargo llvm-cov`.
set -euo pipefail
OUT="target/llvm-cov"
IGNORE='(^|/)tests/|src/[^/]+/bin/|/\.cargo/registry/'
cargo llvm-cov --no-report --no-fail-fast --ignore-filename-regex "${IGNORE}" "$@"
cargo llvm-cov report --ignore-filename-regex "${IGNORE}"
mkdir -p "${OUT}"
cargo llvm-cov report --json --output-path "${OUT}/coverage.json" --ignore-filename-regex "${IGNORE}"
