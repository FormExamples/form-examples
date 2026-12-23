#!/usr/bin/env bash
# Download a crate's locked dependencies, trying again when the network drops.
# Run in the crate's directory; ci.yml calls it before each crate's checks.
set -euo pipefail
for wait in 5 15 45; do
  cargo fetch --locked && exit 0
  echo "cargo fetch failed; trying again in ${wait}s" >&2
  sleep "$wait"
done
exec cargo fetch --locked
