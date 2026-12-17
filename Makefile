# claude mcp add -t stdio -s project svelte -- pnpm dlx @sveltejs/mcp

.PHONY: github-pages ci-minimum-supported-rust-version test-minimum-supported-rust-version test-benchmarks test-coverage

# Publish formexamples.github.io/ to the sibling, top-level, read-only
# github.com/FormExamples/formexamples.github.io repo, per
# spec/monorepo-github-pages/. Delegates to bin/make-github-pages, a POSIX
# shell script that runs
#   git subtree push --prefix=formexamples.github.io github-pages main
# (and, unlike this target alone, adds the github-pages remote first if
# it's missing — e.g. on a fresh clone — and supports --dry-run).
github-pages:
	bin/make-github-pages

# Check and test every Axum crate on the minimum supported Rust version (N-2)
# and the version after it (N-1), per spec/rust-msrv-n-minus-2/. Delegates to
# bin/make-ci-minimum-supported-rust-version; pass slugs with
#   bin/make-ci-minimum-supported-rust-version <slug>…
# to run a subset.
ci-minimum-supported-rust-version:
	bin/make-ci-minimum-supported-rust-version

# The older name of the target above.
test-minimum-supported-rust-version: ci-minimum-supported-rust-version

# Run the benchmarks: the HTML scoring engines (bin/benchmark-engines) and the
# Rust engines' criterion benches. Delegates to bin/test-benchmarks.
test-benchmarks:
	bin/test-benchmarks

# Measure Rust test coverage with cargo-llvm-cov in each Axum crate; needs a
# Postgres (PGHOST, PGPORT, PGUSER). Delegates to bin/test-coverage.
test-coverage:
	bin/test-coverage
