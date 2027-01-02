# bin/ tools reference

Auto-generated from each tool's source header by `bin/generate-tools-doc.py` — do not hand-edit. Run the generator after adding or re-documenting a tool.

162 tools.

- [`bin/axum-api-namespace`](#axum-api-namespace)
- [`bin/axum-axa-0-10`](#axum-axa-0-10)
- [`bin/axum-axa-0-11`](#axum-axa-0-11)
- [`bin/axum-axa-0-12`](#axum-axa-0-12)
- [`bin/axum-axa-0-13`](#axum-axa-0-13)
- [`bin/axum-axa-0-14`](#axum-axa-0-14)
- [`bin/axum-axa-0-16`](#axum-axa-0-16)
- [`bin/axum-axa-0-19`](#axum-axa-0-19)
- [`bin/axum-axa-0-20`](#axum-axa-0-20)
- [`bin/axum-axa-0-26`](#axum-axa-0-26)
- [`bin/axum-axa-0-31`](#axum-axa-0-31)
- [`bin/axum-axa-0-7`](#axum-axa-0-7)
- [`bin/axum-axa-0-8`](#axum-axa-0-8)
- [`bin/axum-axa-0-9`](#axum-axa-0-9)
- [`bin/axum-axa-adopt`](#axum-axa-adopt)
- [`bin/axum-axa-upgrade`](#axum-axa-upgrade)
- [`bin/axum-check-constraints`](#axum-check-constraints)
- [`bin/axum-chrono-to-jiff`](#axum-chrono-to-jiff)
- [`bin/axum-crud-tests`](#axum-crud-tests)
- [`bin/axum-cursor-pagination`](#axum-cursor-pagination)
- [`bin/axum-entity-routes`](#axum-entity-routes)
- [`bin/axum-fixture-checks`](#axum-fixture-checks)
- [`bin/axum-forbid-unsafe`](#axum-forbid-unsafe)
- [`bin/axum-msrv-set`](#axum-msrv-set)
- [`bin/axum-mutants-profile`](#axum-mutants-profile)
- [`bin/axum-patch-merge`](#axum-patch-merge)
- [`bin/axum-request-validation`](#axum-request-validation)
- [`bin/axum-safe-writes`](#axum-safe-writes)
- [`bin/axum-soft-delete`](#axum-soft-delete)
- [`bin/axum-sql-columns`](#axum-sql-columns)
- [`bin/axum-sql-constraints`](#axum-sql-constraints)
- [`bin/axum-tests-main`](#axum-tests-main)
- [`bin/benchmark-engines`](#benchmark-engines)
- [`bin/benchmark-gates`](#benchmark-gates)
- [`bin/browser-color-scheme-refactor`](#browser-color-scheme-refactor)
- [`bin/browser-storage-namespace`](#browser-storage-namespace)
- [`bin/clean`](#clean)
- [`bin/clinical-use-notice`](#clinical-use-notice)
- [`bin/consolidate-front-end-html`](#consolidate-front-end-html)
- [`bin/create-form`](#create-form)
- [`bin/es-modules-decomment`](#es-modules-decomment)
- [`bin/es-modules-refactor`](#es-modules-refactor)
- [`bin/fill-full-stack-stubs.py`](#fill-full-stack-stubspy)
- [`bin/form-export-import-refactor`](#form-export-import-refactor)
- [`bin/form-number-range-guard`](#form-number-range-guard)
- [`bin/form-restore-banner-refactor`](#form-restore-banner-refactor)
- [`bin/forms-as-kebab-case`](#forms-as-kebab-case)
- [`bin/forms-as-pascal-case`](#forms-as-pascal-case)
- [`bin/forms-as-snake-case`](#forms-as-snake-case)
- [`bin/forms-as-tsv`](#forms-as-tsv)
- [`bin/forms-shard`](#forms-shard)
- [`bin/generate-api-transcripts`](#generate-api-transcripts)
- [`bin/generate-axum-deny-config.py`](#generate-axum-deny-configpy)
- [`bin/generate-changelog-and-examples.py`](#generate-changelog-and-examplespy)
- [`bin/generate-export-samples`](#generate-export-samples)
- [`bin/generate-form-skills.py`](#generate-form-skillspy)
- [`bin/generate-forms-tsv.py`](#generate-forms-tsvpy)
- [`bin/generate-llms-txt.py`](#generate-llms-txtpy)
- [`bin/generate-persona-dashboard-samples.py`](#generate-persona-dashboard-samplespy)
- [`bin/generate-persona-fhir-bundles.py`](#generate-persona-fhir-bundlespy)
- [`bin/generate-spec.py`](#generate-specpy)
- [`bin/generate-tools-doc.py`](#generate-tools-docpy)
- [`bin/given-family-names`](#given-family-names)
- [`bin/html-date-time-picker-vendor`](#html-date-time-picker-vendor)
- [`bin/html-error-message-contrast-fix`](#html-error-message-contrast-fix)
- [`bin/html-helpers-chooser-rename`](#html-helpers-chooser-rename)
- [`bin/html-helpers-picker-rename`](#html-helpers-picker-rename)
- [`bin/html-share-button-refactor`](#html-share-button-refactor)
- [`bin/html-text-size-select-refactor`](#html-text-size-select-refactor)
- [`bin/html-theme-locale-select-refactor`](#html-theme-locale-select-refactor)
- [`bin/lily-html-refactor`](#lily-html-refactor)
- [`bin/lily-svelte-refactor`](#lily-svelte-refactor)
- [`bin/lily-svelte-status`](#lily-svelte-status)
- [`bin/lily-svelte-sync`](#lily-svelte-sync)
- [`bin/lily-svelte-theme-locale-select-refactor`](#lily-svelte-theme-locale-select-refactor)
- [`bin/lily-sync`](#lily-sync)
- [`bin/make-ci-minimum-supported-rust-version`](#make-ci-minimum-supported-rust-version)
- [`bin/make-github-pages`](#make-github-pages)
- [`bin/migrate-sql-filenames.py`](#migrate-sql-filenamespy)
- [`bin/mutation-test-axum`](#mutation-test-axum)
- [`bin/mutation-test-engines`](#mutation-test-engines)
- [`bin/node-current-version-set`](#node-current-version-set)
- [`bin/normalize`](#normalize)
- [`bin/oxford-spelling-sweep`](#oxford-spelling-sweep)
- [`bin/page-header-layout-refactor`](#page-header-layout-refactor)
- [`bin/route-svelte-layout`](#route-svelte-layout)
- [`bin/sql-grade-provisional-columns`](#sql-grade-provisional-columns)
- [`bin/sql-schema-namespace`](#sql-schema-namespace)
- [`bin/svelte-autosave-restore-fix`](#svelte-autosave-restore-fix)
- [`bin/svelte-date-time-picker-vendor`](#svelte-date-time-picker-vendor)
- [`bin/svelte-demo-in-memory`](#svelte-demo-in-memory)
- [`bin/svelte-form-progress`](#svelte-form-progress)
- [`bin/svelte-helpers-chooser-rename`](#svelte-helpers-chooser-rename)
- [`bin/svelte-helpers-picker-rename`](#svelte-helpers-picker-rename)
- [`bin/svelte-kit-3-theme-url-fix.py`](#svelte-kit-3-theme-url-fixpy)
- [`bin/svelte-lily-components`](#svelte-lily-components)
- [`bin/svelte-lily-data-grid`](#svelte-lily-data-grid)
- [`bin/svelte-lily-headless-0-11`](#svelte-lily-headless-0-11)
- [`bin/svelte-lily-headless-0-19`](#svelte-lily-headless-0-19)
- [`bin/svelte-lily-picker-bar-0-12`](#svelte-lily-picker-bar-0-12)
- [`bin/svelte-lily-picker-bar-0-13`](#svelte-lily-picker-bar-0-13)
- [`bin/svelte-lily-picker-bar-0-6`](#svelte-lily-picker-bar-0-6)
- [`bin/svelte-lily-picker-bar-0-7`](#svelte-lily-picker-bar-0-7)
- [`bin/svelte-lily-picker-defaults`](#svelte-lily-picker-defaults)
- [`bin/svelte-lily-pnpm-migrate`](#svelte-lily-pnpm-migrate)
- [`bin/svelte-lily-record-editor`](#svelte-lily-record-editor)
- [`bin/svelte-lily-scope-rename`](#svelte-lily-scope-rename)
- [`bin/svelte-lily-theme-picker-0-4`](#svelte-lily-theme-picker-0-4)
- [`bin/svelte-lint-format-refactor`](#svelte-lint-format-refactor)
- [`bin/svelte-locale-select-refactor`](#svelte-locale-select-refactor)
- [`bin/svelte-pnpm-workspace-fix`](#svelte-pnpm-workspace-fix)
- [`bin/svelte-semantic-text-contrast`](#svelte-semantic-text-contrast)
- [`bin/svelte-share-button-refactor`](#svelte-share-button-refactor)
- [`bin/svelte-site-static`](#svelte-site-static)
- [`bin/svelte-test-result-theming-backport`](#svelte-test-result-theming-backport)
- [`bin/svelte-text-size-select-refactor`](#svelte-text-size-select-refactor)
- [`bin/svelte-theme-css-sync`](#svelte-theme-css-sync)
- [`bin/svelte-typescript-7`](#svelte-typescript-7)
- [`bin/svelte-vitest-app-env-alias-fix`](#svelte-vitest-app-env-alias-fix)
- [`bin/sync-form-tasks-checkboxes`](#sync-form-tasks-checkboxes)
- [`bin/sync-from-skel-to-forms`](#sync-from-skel-to-forms)
- [`bin/test`](#test)
- [`bin/test-axum-project`](#test-axum-project)
- [`bin/test-axum-routes`](#test-axum-routes)
- [`bin/test-benchmarks`](#test-benchmarks)
- [`bin/test-blank-assessment`](#test-blank-assessment)
- [`bin/test-client-api-paths`](#test-client-api-paths)
- [`bin/test-clinical-promotion`](#test-clinical-promotion)
- [`bin/test-coverage`](#test-coverage)
- [`bin/test-crypto-inventory`](#test-crypto-inventory)
- [`bin/test-e2e`](#test-e2e)
- [`bin/test-engine-coverage`](#test-engine-coverage)
- [`bin/test-engine-parity`](#test-engine-parity)
- [`bin/test-engine-properties`](#test-engine-properties)
- [`bin/test-engine-sql-values`](#test-engine-sql-values)
- [`bin/test-engines`](#test-engines)
- [`bin/test-examples-conformance`](#test-examples-conformance)
- [`bin/test-flag-priority`](#test-flag-priority)
- [`bin/test-form`](#test-form)
- [`bin/test-form-namespacing`](#test-form-namespacing)
- [`bin/test-persona-options`](#test-persona-options)
- [`bin/test-personas`](#test-personas)
- [`bin/test-pq-tls`](#test-pq-tls)
- [`bin/test-reference-cases`](#test-reference-cases)
- [`bin/test-security-policy`](#test-security-policy)
- [`bin/test-sql-apply`](#test-sql-apply)
- [`bin/test-tools`](#test-tools)
- [`bin/test-tutorials`](#test-tutorials)
- [`bin/test-unread-answers`](#test-unread-answers)
- [`bin/test-vendored-uniformity`](#test-vendored-uniformity)
- [`bin/update`](#update)
- [`bin/update-group-b-plans.py`](#update-group-b-planspy)
- [`bin/verify-blank-submit`](#verify-blank-submit)
- [`bin/verify-personas`](#verify-personas)
- [`bin/protobuf/generate-protobuf-representations.py`](#protobufgenerate-protobuf-representationspy)
- [`bin/openapi/generate-openapi-combined.py`](#openapigenerate-openapi-combinedpy)
- [`bin/openapi/generate-openapi-representations.py`](#openapigenerate-openapi-representationspy)
- [`bin/back-end-with-axum/generate-axum-agents.py`](#back-end-with-axumgenerate-axum-agentspy)
- [`bin/back-end-with-axum/generate-back-end-with-axum-setup.py`](#back-end-with-axumgenerate-back-end-with-axum-setuppy)
- [`bin/back-end-with-axum/generate-rust-docs.py`](#back-end-with-axumgenerate-rust-docspy)
- [`bin/sql/generate-sql-combined.py`](#sqlgenerate-sql-combinedpy)
- [`bin/sql/generate-sql-comments.py`](#sqlgenerate-sql-commentspy)

<h2 id="axum-api-namespace"><code>bin/axum-api-namespace</code></h2>

```text
bin/axum-api-namespace — serve every form's HTTP API under `/api/<slug>/`.

Per [`spec/form-namespacing/`](../spec/form-namespacing/), each form subproject
is fully namespaced by its slug, so every domain route a form's
`back-end-with-axum/` crate serves starts with `/api/<slug>/`. For example
`/api/pre-operative-assessment-by-clinician/patients` replaces `/api/patients`,
and the served OpenAPI document moves to
`/api/pre-operative-assessment-by-clinician/openapi.yaml`. The axa health
checks (`/_health/*`) stay outside the namespace.

The tool rewrites every `api/` path token that is not yet namespaced, in each
form's:

    back-end-with-axum/src/**/*.rs       `.prefix("api/<plural>/")` and docs
    back-end-with-axum/tests/**/*.rs     request paths
    back-end-with-axum/*.md, spec/**/*.md  crate docs
    examples/api-create.http             bin/generate-api-transcripts output
    index.md, spec/, doc/, scripts/*.sh  the form's own docs and demo scripts
    openapi/hand/routes.yaml             hand-documented routes
    front-end-with-html/**/*.{js,html,md}  fetch paths and docs
    front-end-with-svelte/src/**, *.md   fetch paths and docs

A token counts as a path when `api/` is not preceded by a letter, digit, `_`,
`.` or `-`, so `openapi/`, `../../openapi/` and `bin/openapi/` are left alone,
and so are module paths under `lib/api/` (`$lib/api/...`, `#lib/api/...`).
A URL on another host is left alone. A token already followed by `<slug>/` is left alone, so the tool is idempotent.

Afterwards regenerate the derived artefacts, which read the crates' prefixes:

    python3 bin/openapi/generate-openapi-representations.py
    python3 bin/openapi/generate-openapi-combined.py <slug>...

This is an ongoing convention, not a one-shot migration: `cargo run --
generate scaffold --api` emits `.prefix("api/<plural>/")`, so run this tool on
a newly scaffolded crate. `--check` is the CI drift detector.

Usage:
  bin/axum-api-namespace <slug>...        # named forms
  bin/axum-api-namespace --all            # every form
  bin/axum-api-namespace --dry-run --all  # show what would change
  bin/axum-api-namespace --check --all    # CI drift check (non-zero on drift)
  bin/axum-api-namespace --verbose --all  # list every file touched
```

<h2 id="axum-axa-0-10"><code>bin/axum-axa-0-10</code></h2>

```text
bin/axum-axa-0-10 — move each form's `back-end-with-axum/` from axa 0.9 to 0.10.

What it changes in a crate:

  Cargo.toml                axa 0.10; the dev-dependency on axa with the
                            `testing` feature becomes `axa-test = "0.1"`
  tests/*.rs                `axa::testing::prelude` becomes `axa_test::prelude`,
                            `axa::TestServer` becomes `axa_test::TestServer`, and
                            a file that takes the test helpers from
                            `axa::prelude` also imports `axa_test::prelude`
  Cargo.lock                axa 0.10 and axa-test 0.1, by `cargo update -p axa`,
                            so nothing else in the lock moves; unless --no-lock

0.10 moves the `testing` feature to its own crate, axa-test, and renames 13
subcrates (axa-worker is now axa-postgres-job-queue). No crate depends on a
subcrate directly, and every feature, module and table name stays the same, so
nothing else changes. In 0.9 `axa::prelude` re-exported the test helpers
(`boot_test`, `request`, `TestServer`) under `testing`; in 0.10 it does not.

A crate already moved is skipped, so the tool can be rerun. A crate whose axa
lines differ from the expected shape stops the run before anything is written.

Usage:
  bin/axum-axa-0-10 <slug>...          # named forms
  bin/axum-axa-0-10 --all              # every form's Axum crate
  bin/axum-axa-0-10 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-10 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-10 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-11"><code>bin/axum-axa-0-11</code></h2>

```text
bin/axum-axa-0-11 — move each form's `back-end-with-axum/` from axa 0.10 to 0.11.

What it changes in a crate:

  Cargo.toml                axa 0.11 and axa-test 0.2
  tests/**/readiness.rs     `/_readiness` becomes `/_health/ready`
  .github/workflows/ci.yaml `DATABASE_URL` becomes `DB_URL`
  Cargo.lock                axa 0.11 and axa-test 0.2, by
                            `cargo update -p axa -p axa-test`, so nothing else in
                            the lock moves; unless --no-lock

0.11 reads `DB_URL`, not `DATABASE_URL` (production refuses to boot without it),
and serves health at `/_health/live`, `/_health/ready` and `/_health/startup`;
`/_ping`, `/_health` and `/_readiness` answer 404. What else it breaks is unused
here: no crate calls `body_limit` or depends on an axa subcrate directly. It also answers 503 with `Retry-After`, not 500, when the
database cannot serve, and adds cross-origin and permissions-policy headers;
see help/upgrading-to-0.11 in axa. Set `DB_URL` and move probes before deploying.

A crate already moved is skipped, so the tool can be rerun. A crate whose axa
lines differ from the expected shape stops the run before anything is written.

Usage:
  bin/axum-axa-0-11 <slug>...          # named forms
  bin/axum-axa-0-11 --all              # every form's Axum crate
  bin/axum-axa-0-11 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-11 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-11 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-12"><code>bin/axum-axa-0-12</code></h2>

```text
bin/axum-axa-0-12 — move each form's `back-end-with-axum/` from axa 0.11 to 0.12.

What it changes in a crate:

  Cargo.toml                axa 0.12, whose `sqlx` feature is `postgres-sqlx`,
                            and axa-test 0.3
  src/**/*.rs               `axa::sqlx` is `axa::postgres_sqlx`, also inside a
                            `use axa::{...}` block, kept in order
  Cargo.lock                axa 0.12 and axa-test 0.3, by
                            `cargo update -p axa -p axa-test`, so nothing else in
                            the lock moves; unless --no-lock

0.12 names each database feature, crate and module for its database and library;
for a Postgres service the upgrade is renaming, and nothing it does changes. No
crate here uses Diesel, SeaORM or the outbox, which 0.12 also renames.

A crate already moved is skipped, so the tool can be rerun. A crate whose axa
lines differ from the expected shape stops the run before anything is written.

Usage:
  bin/axum-axa-0-12 <slug>...          # named forms
  bin/axum-axa-0-12 --all              # every form's Axum crate
  bin/axum-axa-0-12 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-12 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-12 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-13"><code>bin/axum-axa-0-13</code></h2>

```text
bin/axum-axa-0-13 — move each form's `back-end-with-axum/` from axa 0.12 to 0.13.

What it changes in a crate:

  Cargo.toml                axa 0.13 and axa-test 0.4
  Cargo.lock                axa 0.13 and axa-test 0.4, by
                            `cargo update -p axa -p axa-test`, so only axa's own
                            crates move; unless --no-lock

Unlike 0.12, 0.13 needed no source change in the crate it was trialled on
(forms/apgar-score: `cargo check --all-targets` and clippy clean). The tests need
Postgres and were run separately.

axa 0.13.0 is younger than this repo's 3-day minimum publish age until
2026-11-17; the lock step sets CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow for
that `cargo update` only, so it works before and after that date.

A crate already moved is skipped, so the tool can be rerun. A crate whose axa
lines differ from the expected shape stops the run before anything is written.

Usage:
  bin/axum-axa-0-13 <slug>...          # named forms
  bin/axum-axa-0-13 --all              # every form's Axum crate
  bin/axum-axa-0-13 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-13 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-13 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-14"><code>bin/axum-axa-0-14</code></h2>

```text
bin/axum-axa-0-14 — move each form's `back-end-with-axum/` from axa 0.13 to 0.14.

What it changes in a crate:

  Cargo.toml                axa 0.14 and axa-test 0.5
  Cargo.lock                axa 0.14 and axa-test 0.5, by
                            `cargo update -p axa -p axa-test`, so only axa's own
                            crates move; unless --no-lock

0.14 needed no source change in the crate it was trialled on
(forms/apgar-score: `cargo check --all-targets` and clippy clean). The lock update
also moves axa-cursor-pagination (0.1.2) and axa-postgres-job-queue (0.3.0).

axa 0.14.0 was younger than this repo's minimum publish age when locked; the lock
step sets CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow for that `cargo update`
only, so it works before and after the cooldown ends.

A crate already moved is skipped, so the tool can be rerun. A crate whose axa
lines differ from the expected shape stops the run before anything is written.

Usage:
  bin/axum-axa-0-14 <slug>...          # named forms
  bin/axum-axa-0-14 --all              # every form's Axum crate
  bin/axum-axa-0-14 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-14 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-14 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-16"><code>bin/axum-axa-0-16</code></h2>

```text
bin/axum-axa-0-16 — move each form's `back-end-with-axum/` from axa 0.14 to 0.16.

What it changes in a crate:

  Cargo.toml                axa 0.16 and axa-test 0.7
  src/<snake>/app.rs        `cli::Command` has a `Health` variant in 0.16: `run` answers
                            it before connecting to anything, with `axa::cli::health`,
                            and the later `match` lists it beside `Check`
  Cargo.lock                axa 0.16 and axa-test 0.7, by
                            `cargo update -p axa -p axa-test`, so only axa's own crates
                            move; unless --no-lock

0.15 is skipped: axa-test 0.6 and axa 0.15 were superseded the same day. Nothing else in
the 0.15 or 0.16 upgrade guides touches these crates (no web sessions, no hand-built
`config::Server`, no MySQL queue, no `SETUP_STATEMENTS` match). The job queue's new setup
statements run at boot, as every crate uses `Queue::connect`.

Both versions were hours old when the fleet moved, inside the minimum publish age; the
lock step sets CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow for that `cargo update`
only, so it works before and after the cooldown ends.

A crate already moved is skipped, so the tool can be rerun. A crate whose axa lines or
`run` function differ from the expected shape stops the run before anything is written.

Usage:
  bin/axum-axa-0-16 <slug>...          # named forms
  bin/axum-axa-0-16 --all              # every form's Axum crate
  bin/axum-axa-0-16 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-16 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-16 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-19"><code>bin/axum-axa-0-19</code></h2>

```text
bin/axum-axa-0-19 — move each form's `back-end-with-axum/` from axa 0.16 to 0.19.

What it changes in a crate:

  Cargo.toml    axa 0.19 and axa-test 0.10
  Cargo.lock    axa 0.19 and axa-test 0.10, by `cargo update -p axa -p axa-test`, so only
                axa's own crates move; unless --no-lock

0.17 and 0.18 are passed through: their upgrade guides need only the version for these
crates (no Diesel, sessions, http-client or Keycloak/PASETO guards). 0.19 moves the job
queues' times from chrono to jiff; no crate here passes a time to the queue (`run_at`,
`first_at`, `JobInfo`), and axa's own sqlx no longer enables the `chrono` feature, which
no crate needs now that the models use jiff-sqlx. Rust 1.99 is the minimum, which is the
fleet's MSRV already.

The versions were hours old when the fleet moved, inside the minimum publish age; the lock
step sets CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow for that `cargo update` only.

Usage:
  bin/axum-axa-0-19 <slug>...          # named forms
  bin/axum-axa-0-19 --all              # every form's Axum crate
  bin/axum-axa-0-19 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-19 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-19 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-20"><code>bin/axum-axa-0-20</code></h2>

```text
bin/axum-axa-0-20 — move each form's `back-end-with-axum/` from axa 0.19 to 0.20.

What it changes in a crate:

  Cargo.toml    axa 0.20 and axa-test 0.11
  Cargo.lock    axa 0.20 and axa-test 0.11, by `cargo update -p axa -p axa-test`, so only
                axa's own crates move; unless --no-lock

The 0.20 upgrade guide needs only the version for these crates: Zstd is now an opt-in `zstd`
feature of axa, and no crate sends or takes Zstd bodies, so none enables it.

The versions were hours old when the fleet moved, inside the minimum publish age; the lock
step sets CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow for that `cargo update` only.

Usage:
  bin/axum-axa-0-20 <slug>...          # named forms
  bin/axum-axa-0-20 --all              # every form's Axum crate
  bin/axum-axa-0-20 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-20 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-20 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-26"><code>bin/axum-axa-0-26</code></h2>

```text
bin/axum-axa-0-26 — move each form's `back-end-with-axum/` from axa 0.20 to 0.26, off ring.

What it changes in a crate:

  Cargo.toml    axa 0.26 with the `post-quantum-cryptography` feature, axa-test 0.17, and
                sqlx's `tls-rustls-aws-lc-rs` in place of `tls-rustls-ring-webpki`
  Cargo.lock    `cargo update -p axa -p axa-test`, so only axa's crates and what they
                need move; unless --no-lock

Why: spec/post-quantum-cryptography/ — a TLS 1.3 connection should prefer the hybrid
`X25519MLKEM768`, and rustls's `ring` provider has no post-quantum group, so a
dependency that selects ring removes the hybrid with no error. axa 0.25 moved every
connection, sqlx included, to aws-lc-rs; the crate's own sqlx line must name
`tls-rustls-aws-lc-rs` too, or sqlx goes back to ring. With these features no ring is
built at all, and deny.toml (bin/generate-axum-deny-config.py) bans it, so
`cargo deny check` fails if a dependency brings it back.

The 0.21-0.26 upgrade guides need only the versions for these crates: none uses job-queue
schedules, `RetryAfter`, `Defaults { .. }`, the outbox or Toasty. aws-lc-rs builds AWS-LC,
so the build machine needs a C compiler (and CMake on some platforms).

The lock step sets CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow for that `cargo update`
only, as axa 0.26 was two days old when the fleet moved.

Usage:
  bin/axum-axa-0-26 <slug>...          # named forms
  bin/axum-axa-0-26 --all              # every form's Axum crate
  bin/axum-axa-0-26 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-26 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-26 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-31"><code>bin/axum-axa-0-31</code></h2>

```text
bin/axum-axa-0-31 — move each form's `back-end-with-axum/` from axa 0.27 to 0.31.

What it changes in a crate:

  Cargo.toml    axa 0.31 and axa-test 0.22
  Cargo.lock    axa 0.31 and axa-test 0.22, by `cargo update -p axa -p axa-test`, so only
                axa's own crates and what they need move; unless --no-lock

The 0.28-0.31 upgrade guides need only the versions for these crates: none uses
`axa_web_session`, `maud`, SeaORM (`axa::schema`), `Outbox`, or asserts HTTP `408` on a
write timeout (0.29 moved write timeouts to `504`). Minimum Rust is 1.99 since axa 0.30,
matching this repository's N-2 MSRV (`spec/rust-msrv-n-minus-2/`, `bin/axum-msrv-set`).

The lock step sets CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow for that `cargo update`
only, skipping the minimum publish-age cooldown.

Usage:
  bin/axum-axa-0-31 <slug>...          # named forms
  bin/axum-axa-0-31 --all              # every form's Axum crate
  bin/axum-axa-0-31 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-31 --jobs N --all     # parallel lock updates (default 8)
  bin/axum-axa-0-31 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-31 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-7"><code>bin/axum-axa-0-7</code></h2>

```text
bin/axum-axa-0-7 — move each form's `back-end-with-axum/` from axa 0.6 to 0.7.

What it changes in a crate:

  Cargo.toml                axa 0.7, and the `offset-pagination` feature, the new
                            name of `pagination`
  src, tests                `axa::offset_pagination` in place of `axa::pagination`,
                            the old path, which 0.7 keeps only as an alias
  Cargo.lock                `cargo update -p axa`, unless --no-lock

Nothing else in 0.7 needs a change here: no crate builds a `config::Server` or a
ratelimit `Verdict` by hand, and the queue starts with `Queue::connect`, which adds
the new queue tables itself. The 0.7 additions that change behaviour (a `304` to a
matching `If-None-Match`, dropping a client that stops reading after
`SEND_STALL_TIMEOUT_SECONDS`) come with the standard stack and need no code.

Every edit to a crate is planned and asserted before any is written, so a crate
that differs from the expected shape stops with its name and stays untouched. A
crate already moved is skipped, so the tool can be rerun.

Usage:
  bin/axum-axa-0-7 <slug>...          # named forms
  bin/axum-axa-0-7 --all              # every form's Axum crate
  bin/axum-axa-0-7 --all --no-lock    # leave Cargo.lock to `cargo update -p axa`
  bin/axum-axa-0-7 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-7 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-8"><code>bin/axum-axa-0-8</code></h2>

```text
bin/axum-axa-0-8 — move each form's `back-end-with-axum/` from axa 0.7 to 0.8.

What it changes in a crate:

  Cargo.toml                axa 0.8
  Cargo.lock                axa 0.8 and axa-cursor-pagination 0.1.1, by
                            `cargo update -p axa -p axa-cursor-pagination`, so
                            nothing else in the lock moves; unless --no-lock

Only the `outbox` feature breaks in 0.8 (axa-outbox 0.2.0 keeps an insert-only
record), and no crate here turns it on. axa-cursor-pagination 0.1.1 moves to
`base64` 0.23 and encodes cursors as before, so a cursor issued under 0.7 still
reads. No source changes.

A crate already moved is skipped, so the tool can be rerun. A crate whose axa line
differs from the expected shape stops the run before anything is written.

Usage:
  bin/axum-axa-0-8 <slug>...          # named forms
  bin/axum-axa-0-8 --all              # every form's Axum crate
  bin/axum-axa-0-8 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-8 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-8 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-0-9"><code>bin/axum-axa-0-9</code></h2>

```text
bin/axum-axa-0-9 — move each form's `back-end-with-axum/` from axa 0.8 to 0.9.

What it changes in a crate:

  Cargo.toml                axa 0.9
  Cargo.lock                axa 0.9 and axa-worker 0.2, by
                            `cargo update -p axa -p axa-worker`, so nothing else
                            in the lock moves; unless --no-lock

0.9 breaks three things, and no crate here uses any of them: it removes offset
paging (every crate pages by cursor, after bin/axum-cursor-pagination); it renames
axa-idempotency's `lease` (no crate turns idempotency on); and axa-worker's
`cancel` and `retry` take a transaction, a `by` and a `reason` (no crate calls
them). The queue starts with `Queue::connect`, which makes the new insert-only
`axa_job_acts` table itself. No source changes.

A crate already moved is skipped, so the tool can be rerun. A crate whose axa line
differs from the expected shape stops the run before anything is written.

Usage:
  bin/axum-axa-0-9 <slug>...          # named forms
  bin/axum-axa-0-9 --all              # every form's Axum crate
  bin/axum-axa-0-9 --all --no-lock    # leave Cargo.lock to `cargo update`
  bin/axum-axa-0-9 --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-0-9 --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-adopt"><code>bin/axum-axa-adopt</code></h2>

```text
bin/axum-axa-adopt — take up what axa 0.6 offers beyond its problems, in each
form's `back-end-with-axum/`.

What it changes in a crate:

  Cargo.toml                the `ratelimit` feature
  support/mod.rs            `RATE_LIMIT_REQUESTS` and `RATE_LIMIT_WINDOW_SECONDS`:
                            600 requests a minute per client
  app.rs                    `router` layers `axa::ratelimit::by_client` on the
                            routes, then applies the standard stack. The limit has
                            to sit inside that stack, which works out the client's
                            address and gives a refusal its request id and
                            security headers; `into_app` leaves no room for it
  app.rs                    the `seed` task is development only, so `task seed`
                            cannot put made-up records into production

`--check` also fails a crate whose list routes skip axa's paging helpers: a
`page.headers(...)` written by hand, or an `{items, total}` envelope where
`Page::respond` gives the bare array that `openapi.yaml` documents. Those few
hand-written controllers are fixed by hand, not by this tool.

The rate limit counts per process, by the address axa resolved, so behind a
proxy `TRUSTED_PROXIES` must list it. Health probes are never limited.

Every edit to a crate is planned and asserted before any is written, so a crate
that differs from the expected shape stops with its name and stays untouched. A
crate already done is skipped, so the tool can be rerun. Cargo.lock is left to
`cargo update -p axa`.

Usage:
  bin/axum-axa-adopt <slug>...          # named forms
  bin/axum-axa-adopt --all              # every form's Axum crate
  bin/axum-axa-adopt --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-adopt --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-axa-upgrade"><code>bin/axum-axa-upgrade</code></h2>

```text
bin/axum-axa-upgrade — move each form's `back-end-with-axum/` to axa 0.6, which
answers every failure as an RFC 9457 problem itself.

What it changes in a crate:

  Cargo.toml                axa 0.6; the `problem` feature goes, as axa no longer
                            needs it
  app.rs                    `router` is `into_app` again
  support/problem.rs        removed: axa covers Axum's 404, 405, 413 and extractor
                            refusals
  support/paging.rs         removed: `Page::bounds`, `Page::respond`, and `?` on
                            `PageParams::resolve` replace it
  support/mod.rs            `PAGE_LIMITS`, the one part of paging.rs that was ours
  support/prelude.rs        `axa::extract::{Json, Path, Query}` in place of Axum's,
                            so a refused request says what was wrong
  controllers, models       call the `Page` methods
  tests/**/problem.rs       expect a `detail` on an extractor's refusal

Every edit to a crate is planned and asserted before any is written, so a crate
that differs from the expected shape stops with its name and stays untouched. A
crate already moved is skipped, so the tool can be rerun. Cargo.lock is left to
`cargo update -p axa`.

Usage:
  bin/axum-axa-upgrade <slug>...          # named forms
  bin/axum-axa-upgrade --all              # every form's Axum crate
  bin/axum-axa-upgrade --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-axa-upgrade --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-check-constraints"><code>bin/axum-check-constraints</code></h2>

```text
bin/axum-check-constraints — give each form's `back-end-with-axum/` the CHECK
constraints its `sql/` declares, so the database refuses what the form refuses.

The crates' migrations were generated without them, so a crate stored any
value: `"sex": "banana"` answered 200. This writes one migration per crate,
`20261107600000_check_constraints`, holding every CHECK from `sql/` whose
columns the crate's table has, each named as Postgres would name it
(`<table>_<column>_check`; a name over 63 bytes is cut and ends in a
hash of the whole, so two long names cannot collide).

Each constraint is added `NOT VALID`: new writes are checked at once, and rows
already stored are left alone, so a database holding an old bad row still
migrates and starts. `ALTER TABLE ... VALIDATE CONSTRAINT` checks those rows
once they are fixed.

It also writes `build.rs`, which tells Cargo to rebuild when `migrations/`
changes. `sqlx::migrate!` embeds the migrations at compile time, so without it
a new migration file is silently left out of the next build.

A second migration, `20261107700000_length_constraints`, holds the lengths of
`sql/`'s `VARCHAR(n)` and `CHAR(n)` columns as `char_length(column) <= n` checks,
`NOT VALID` likewise, because the crates' columns were migrated without a length.

A CHECK naming a column the crate's table lacks is skipped and counted.

Both migrations are written once. A database may have run them, so they are left
as they are when `sql/` changes: bin/axum-sql-constraints writes the difference as
a new migration, and its --check compares the CHECKs.

Usage:
  bin/axum-check-constraints <slug>...          # named forms
  bin/axum-check-constraints --all              # every form's Axum crate
  bin/axum-check-constraints --root DIR --all   # a copy of the repo at DIR
  bin/axum-check-constraints --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-chrono-to-jiff"><code>bin/axum-chrono-to-jiff</code></h2>

```text
bin/axum-chrono-to-jiff — move every Axum crate from chrono to jiff.

sqlx 0.9 has no jiff feature, so rows decode through `jiff-sqlx`, BurntSushi's wrapper
types with sqlx Postgres codecs and serde. In each `back-end-with-axum/`:

  Cargo.toml     drop the sqlx `chrono` feature and the chrono dependency; add
                 jiff 1.1 (serde) and jiff-sqlx 1.0.0 (postgres, serde)
  src/*/support/prelude.rs
                 Date, Time and DateTimeWithTimeZone become jiff_sqlx::Date, ::Time and
                 ::Timestamp; the chrono re-export goes
  other sources  the few direct chrono uses (`Utc::now()`, ISO date parsing, test
                 fixtures) are rewritten onto jiff; none are left
  Cargo.lock     `cargo metadata`, so only the lock moves; unless --no-lock

JSON note: a timestamp now serializes with a `Z` suffix (`2026-11-17T09:00:00Z`) instead
of chrono's `+00:00`; both are RFC 3339 and `date-time` in OpenAPI. Chrono remains in each
lockfile as a transitive dependency of axa (croner) and axum-test; nothing here names it.

A crate already moved is skipped, so the tool can be rerun. A crate with chrono in a shape
the rewrites do not know stops the run before anything is written.

Usage:
  bin/axum-chrono-to-jiff [--no-lock] [--root DIR] --all|<slug>...
  bin/axum-chrono-to-jiff --check --all|<slug>...    # CI drift check
```

<h2 id="axum-crud-tests"><code>bin/axum-crud-tests</code></h2>

```text
bin/axum-crud-tests — generate full CRUD request tests for every routed table in every Axum crate.

Per `tasks.md` S3 A8 ("Generate create, update, list and delete request tests
for every table in every crate. Pilot on apgar-score"), this generates
`tests/requests/crud_all.rs` and wires `mod crud_all;` into
`tests/requests/mod.rs` for each crate whose controllers follow the standard
REST CRUD pattern (`get(list)`, `post(add)`, `get(get_one)`, `put(update)`,
`patch(merge_patch)`, `delete(remove)`).

Each generated test boots a clean seeded database (`seed::<App>(&ctx)`), reads
the seeded row for that table, exercises:
  1. GET list (`200`)
  2. GET by id (`200`)
  3. PATCH merge-patch with `{}` (`200`, preserving all stored fields)
  4. PATCH real values, read back; a NUL character (`422`); two concurrent
     PATCHes to different fields, neither lost; PUT changed values, read back
  5. DELETE soft-delete (`200`) + GET by id (`404`)
  6. POST create from the writable fields (`200`) + GET read-back, field by field
  7. DELETE cleanup (`200`) + GET by id (`404`)

Idempotent. `--check` is the CI drift detector.

Usage:
  bin/axum-crud-tests [--check] [--all|<slug>...]
  bin/axum-crud-tests --help
```

<h2 id="axum-cursor-pagination"><code>bin/axum-cursor-pagination</code></h2>

```text
bin/axum-cursor-pagination — move each form's `back-end-with-axum/` lists from
offset paging to axa's signed cursor paging.

A list then takes `?limit=` and an opaque `?cursor=`, and answers a bare JSON
array with `Link: <...>; rel="next"` while more rows follow. There is no total
and no `?offset=`: a total counts rows a caller may not see, an offset is the
caller's to choose, and a cursor is signed over its position and its query, so a
caller cannot make one up, edit one, or carry it to another list or filter. A bad
limit or cursor is a `422`, never clamped.

What it changes in a crate:

  Cargo.toml                the `cursor-pagination` feature in place of
                            `offset-pagination`
  support/mod.rs            `PAGE_LIMITS` as `CursorLimits`; `cursor_key`, which
                            reads the `CURSOR_KEY` secret (required where the
                            environment is production-like); `cursor_page`
  support/prelude.rs        `CursorPage`, `OriginalUri` and `cursor_page`
  app.rs                    `App::context` stores the key in the shared store
  controllers               every generated `list` reads its page from the URI
  models                    every `page` drops its `COUNT(*)` and returns rows only
  tests/requests/           `pagination.rs` follows a `Link` and refuses forged,
                            carried and out-of-range pages; `problem.rs` expects a
                            `422` for a forged cursor

The handful of hand-written lists (dashboards, the ADR index) are not generated,
so `--check` names them until they are moved by hand.

Every edit to a crate is planned and asserted before any is written, so a crate
that differs from the expected shape stops with its name and stays untouched. A
crate already moved is skipped, so the tool can be rerun.

Usage:
  bin/axum-cursor-pagination <slug>...          # named forms
  bin/axum-cursor-pagination --all              # every form's Axum crate
  bin/axum-cursor-pagination --root DIR <slug>  # a copy of forms/ at DIR
  bin/axum-cursor-pagination --check --all      # CI drift check (non-zero on drift)
```

<h2 id="axum-entity-routes"><code>bin/axum-entity-routes</code></h2>

```text
Give every SQL table an HTTP route in its form's Axum crate.

bin/axum-entity-routes [--check] [--root DIR] [--all|<slug>...]

Each table in forms/<slug>/sql/ must be reachable through the crate's API.
For a table no controller touches, this writes what is missing: the migration
(from sql/, in the fleet's type mapping, parents first), the model, a
controller under /api/<slug>/<plural>, a request test, and the wiring. A table a
hand-written controller already reads or writes counts as reachable, so the
aggregate APIs of the cardiology and neurodiversity crates are left as they
are. Run bin/axum-soft-delete afterwards; it owns the delete and filter SQL.
--check lists every unreachable table and exits 1 if there is one.
```

<h2 id="axum-fixture-checks"><code>bin/axum-fixture-checks</code></h2>

```text
bin/axum-fixture-checks — make each Axum crate's seed fixtures and test rows
satisfy the CHECK constraints its migrations leave in the database.

The fixtures (`src/<form>/fixtures/*.yaml`) and the literal `INSERT`s in
`tests/` were written before the crates had CHECK constraints, with values such
as `status: "Test status"` or `0` for a score from 1 to 15. This finds each value
a constraint refuses and puts in the first one it allows: the first non-empty
value of an `IN (...)` list, the lowest bound of a range, a value cut to its
column's length, or NULL where nothing else fits. Postgres judges every value, so the semantics are exact, NULL
included. It needs no tables, only a connection, through PGHOST, PGPORT and
PGUSER (default 127.0.0.1 and postgres). PGPORT has no default, so that it
never connects to a server nobody named.

A row it cannot satisfy is listed for a person to fix. `--check` changes
nothing, lists every refused value, and exits non-zero if there is one.

Usage:
  bin/axum-fixture-checks <slug>...       # named forms
  bin/axum-fixture-checks --all           # every form's Axum crate
  bin/axum-fixture-checks --check --all   # report only (non-zero on a refused value)
```

<h2 id="axum-forbid-unsafe"><code>bin/axum-forbid-unsafe</code></h2>

```text
bin/axum-forbid-unsafe — add `#![forbid(unsafe_code)]` to every crate root
in every form's `back-end-with-axum/`.

Nothing in this monorepo's Rust needs `unsafe`: the crates are axum + axa + sqlx request handlers over a relational schema, and a fleet-wide grep before
this tool was written found not one `unsafe` token in any crate source (the
sole match was the word "unsafe" inside a doc comment). `forbid` — rather than
`deny` — states that as a compiler-enforced invariant that a later inner
`#![allow(unsafe_code)]` cannot quietly reopen.

The attribute is per **crate root**, not per file, so each Cargo target needs
its own. Every form's crate has exactly four:

    src/<form_snake_case>/lib.rs           the library
    src/<form_snake_case>/bin/main.rs      the `<form_snake_case>-cli` binary
    migration/src/lib.rs                   the `migration` library
    tests/main.rs                          the one integration-test target
                                           (bin/axum-tests-main)

Insertion point, per file: after any leading `//!` crate-doc block and any
leading blank lines, and before everything else — so the attribute lands above
the existing `#![allow(...)]` runs (`migration/src/lib.rs` starts with two of
them) rather than between them. A file that already carries the attribute is
left alone: the twelve crates carrying hand-written rustdoc already have a
`// Always start with high quality coding conventions.` block, and eight of
those already had `#![forbid(unsafe_code)]` in `lib.rs` before this tool
existed.

This is an ongoing convention, not a one-shot migration. `cargo run -- generate
scaffold` does not emit the attribute, so run this tool on a newly scaffolded
crate; `--check` is the CI drift detector that catches a crate which skipped
it.

Usage:
  bin/axum-forbid-unsafe <slug>...        # named forms
  bin/axum-forbid-unsafe --all            # every form's Axum crate
  bin/axum-forbid-unsafe --dry-run --all  # show what would change
  bin/axum-forbid-unsafe --check --all    # CI drift check (non-zero on drift)
  bin/axum-forbid-unsafe --verbose --all  # list every file touched
```

<h2 id="axum-msrv-set"><code>bin/axum-msrv-set</code></h2>

```text
bin/axum-msrv-set — set the Rust MSRV (current stable N-2) fleet-wide,
per spec/rust-msrv-n-minus-2/.

The spec's guidance assumes a single repo-root Cargo workspace
(`[workspace.package]` with `rust-version`, every member crate inheriting
via `rust-version.workspace = true`). This repo has no such root: each
form's `back-end-with-axum/` is its OWN self-contained workspace (`[workspace]`
with no explicit `members`, which still auto-includes `migration/` as a
member via its path dependency — confirmed by `migration/Cargo.toml`'s
`axa = { workspace = true }`). So the same pattern is applied 355 times,
once per form's workspace, rather than once at a repo root that doesn't
exist:

- `back-end-with-axum/Cargo.toml` gains a `[workspace.package]` table with
  `rust-version = "<MSRV>"`, and its own `[package]` gets
  `rust-version.workspace = true`.
- `back-end-with-axum/migration/Cargo.toml` (a member of the same implicit
  workspace, confirmed above) gets `rust-version.workspace = true` too.

MSRV is computed from the locally installed `rustc`'s stable version minus
two minor releases (e.g. stable 1.98 -> MSRV 1.96), matching the spec's
rule exactly: `--msrv` overrides this for a specific value instead.

This is an ongoing convention, not a one-shot migration: it must be
re-applied (with a new --msrv) every time stable Rust advances, per the
spec's "Maintenance" section. `--check` is the CI drift detector.

Usage:
  bin/axum-msrv-set --msrv 1.96 <slug>...        # named forms
  bin/axum-msrv-set --msrv 1.96 --all            # every form's Axum crate
  bin/axum-msrv-set --msrv 1.96 --dry-run --all  # show what would change
  bin/axum-msrv-set --msrv 1.96 --check --all    # CI drift check (non-zero on drift)
```

<h2 id="axum-mutants-profile"><code>bin/axum-mutants-profile</code></h2>

```text
bin/axum-mutants-profile — give every Axum crate the `[profile.mutants]` that
cargo-mutants builds with, and the lighter `[profile.dev]` debug information.

`bin/mutation-test-axum` runs `cargo mutants` over a crate, which builds every
mutant once in a throwaway copy of the tree. The `mutants` profile makes each
of those builds quicker and smaller: it inherits the test profile, drops debug
information, and turns incremental compilation off (incremental state is never
reused for a mutant, so it would only cost disk). `etc/cargo-mutants.toml`
selects it with `profile = "mutants"`.

Each form's `back-end-with-axum/` is its OWN self-contained workspace (see
bin/axum-msrv-set), so a profile, which Cargo reads only from the workspace
root, is applied once per form: this appends

    [profile.mutants]
    inherits = "test"
    debug = "none"
    incremental = false

to `back-end-with-axum/Cargo.toml`, or corrects the three keys when the table
already exists (other keys in it are kept). It does the same for the dev
profile, which keeps line tables for backtraces and drops the rest of the
debug information, and none at all for dependencies:

    [profile.dev]
    debug = "line-tables-only"
    split-debuginfo = "unpacked"

    [profile.dev.package."*"]
    debug = false

Idempotent. Run it after
`bin/create-form`, since a freshly generated crate does not have the table.

Usage:
  bin/axum-mutants-profile <slug>...        # named forms
  bin/axum-mutants-profile --all            # every form's Axum crate
  bin/axum-mutants-profile --dry-run --all  # show what would change
  bin/axum-mutants-profile --check --all    # CI drift check (non-zero on drift)
```

<h2 id="axum-patch-merge"><code>bin/axum-patch-merge</code></h2>

```text
bin/axum-patch-merge — roll out true JSON Merge Patch semantics across Axum crates.

Per Phase 15 P1-04 (`tasks.md`), scaffolded controllers route both `PUT` and
`PATCH` to `update`, which overwrites every column from `Params` and can clear
omitted fields. This tool:
  1. Copies the canonical `support/patch.rs` (`PatchValue` and `PatchNullable`)
     from `qrisk3-cardiovascular-disease-risk-score` into each crate's `support/`,
     wires `pub mod patch;` in `support/mod.rs`, and re-exports `PatchValue` and
     `PatchNullable` in `support/prelude.rs`.
  2. For every controller routing `.add("{id}", patch(update))` with a
     `pub struct Params`, generates `PatchParams`, `PatchParams::apply_to(Model)`,
     and `pub async fn merge_patch(...)` (omitted = keep stored value, explicit
     `null` clears nullable fields, explicit `null` on non-nullable fields
     returns `422`), and switches `.add("{id}", patch(update))` to
     `.add("{id}", patch(merge_patch))`.

Idempotent. `--check` is the CI drift detector.

Usage:
  bin/axum-patch-merge [--check] [--all|<slug>...]
  bin/axum-patch-merge --help
```

<h2 id="axum-request-validation"><code>bin/axum-request-validation</code></h2>

```text
bin/axum-request-validation — give each form's `back-end-with-axum/` request
validation that names the field, instead of leaving a bad value to the database.

The crates' `Params` structs were plain `String`/`f64`/`Date`, so the only
checks were the database's CHECK constraints (see bin/axum-check-constraints),
which leave `TEXT` unbounded, accept any `double precision`, and take a birth
date in the year 9999. This derives `Validate` on each controller's `Params`
from the column types and calls it in `add` and `update`, answering `422` with
the failed fields in camelCase and the rule codes, never the values:

  - a `text` column            -> length(max = TEXT_MAX), 10 000 characters
  - a `NUMERIC(p,s)` in sql/   -> range of what that precision holds,
                                  e.g. NUMERIC(5,1) is -9999.9 ..= 9999.9
  - a `date` column            -> plausible_date, years 1900 ..= 2200

It writes `support/validation.rs` (identical in every crate) and registers it in
`support/mod.rs`. A `Params` with none of those columns is left alone. Idempotent:
a controller already deriving `Validate` only gains rules for its new fields.

Usage:
  bin/axum-request-validation <slug>...          # named forms
  bin/axum-request-validation --all              # every form's Axum crate
  bin/axum-request-validation --check --all      # CI drift check (non-zero on drift)
  bin/axum-request-validation --root DIR --all   # a copy of the repo at DIR
```

<h2 id="axum-safe-writes"><code>bin/axum-safe-writes</code></h2>

```text
bin/axum-safe-writes — keep concurrent PATCHes, refuse NUL, and keep records off deleted parents.

bin/axum-safe-writes [--check] --all|<slug>...

Three faults of the generated Axum crates, fixed the same way in each:

- Lost updates. A PATCH read the row, merged in memory and wrote every column, so
  of two concurrent PATCHes to different fields one was undone, and both answered
  200. The write now applies only to the row as it was read (`updated_at`
  unchanged); otherwise the row is read again and the patch reapplied.
- NUL. PostgreSQL cannot store U+0000 in text, so a string holding one answered
  500. A middleware (`support/nul.rs`) answers 422 instead.
- Deleted parents. A record could be attached to a soft-deleted row, because the
  foreign key still held. A migration adds a trigger to every foreign key, which
  answers as for a parent that does not exist (409), and
  `tests/requests/live_parent.rs` checks it.

--check lists every file that is out of date and exits 1.
```

<h2 id="axum-soft-delete"><code>bin/axum-soft-delete</code></h2>

```text
Make every Axum crate's delete a true soft delete.

bin/axum-soft-delete [--check] [--root DIR] [--all|<slug>...]

DELETE sets deleted_at and cascades along the crate's ON DELETE CASCADE keys,
in one statement, so a deleted assessment takes its grades with it. Every read
and update then skips deleted rows, deleted_at leaves the request and response
bodies, and a migration makes each unique index cover live rows only, so a
deleted row cannot block its replacement. A key with ON DELETE SET NULL is
left alone, because the reference still says what the row referred to.

--check fails on a crate whose SQL is not in that shape, on a unique index
migrated after that migration, and on a crate without tests/.../soft_delete.rs.
A statement the tool cannot classify is listed for a person to read.
```

<h2 id="axum-sql-columns"><code>bin/axum-sql-columns</code></h2>

```text
bin/axum-sql-columns — give each form's `back-end-with-axum/` every column its
`sql/` declares, under the name `sql/` gives it.

bin/axum-sql-columns [--check] [--stamp YYYYMMDDHHMMSS] [--root DIR] [--all|<slug>...]

The scaffold left some `sql/` columns out of the crates, so the API dropped what
the form collected (outpatient-outcome's EQ-5D-5L and PROMIS answers), and it
named some foreign keys after the parent table rather than as `sql/` does. The
renames were done once, by hand, in `20261109000000_sql_column_names`; this tool
adds what is still missing, in one new migration per crate, `<stamp>_sql_columns`
(first `20261109100000_sql_columns`; a migration already written is never changed,
because a database may have run it). Run bin/axum-sql-constraints first: it renames
columns and brings the old columns' CHECKs up to date.

  migrations   ADD COLUMN in the fleet's type mapping, then each `sql/` CHECK
               and VARCHAR(n) length on those columns, NOT VALID, named as
               bin/axum-check-constraints names them
  model        a field per column; a float drops `Eq` from the derive
  controller   a `Params` field, the insert and the update

A new field is optional in the request, so a client that does not send it
still works: a nullable column stores null, and a NOT NULL column with a
default takes its `sql/` default on insert and keeps its value on update. A
NOT NULL column without a default cannot be added to stored rows, so it is
reported for a person to decide.

--check lists every `sql/` column a crate's table lacks, and exits 1 if there
is one.
```

<h2 id="axum-sql-constraints"><code>bin/axum-sql-constraints</code></h2>

```text
bin/axum-sql-constraints — bring each form's `back-end-with-axum/` database to
the CHECKs, lengths, NOT NULLs and defaults its `sql/` now declares.

bin/axum-check-constraints and bin/axum-sql-columns wrote what `sql/` said on one
day. A database may have run those migrations, so when `sql/` changes they must not
be edited. This follows every migration of a crate, compares where they end with
`sql/`, and writes the difference as one new migration, `<stamp>_sql_constraints`:

  rows         a word that left a CHECK's list is updated to the word that took
               its place, if they differ only in spelling (moderately_severe,
               moderately-severe) or --word names it; else the tool refuses
  constraints  dropped and added, NOT VALID as in bin/axum-check-constraints
  columns      DROP or SET NOT NULL, SET or DROP DEFAULT, RENAME COLUMN
  Rust         a column that became nullable is an Option in Model and Params;
               a renamed one is renamed in the models, controllers, fixtures and
               tests

With no difference it writes nothing, so a second run changes nothing. A column
that `sql/` makes NOT NULL is refused: stored nulls need a person. The down
migration puts the old rules back, but SET NOT NULL fails while a row holds a
null, because a score that was never worked out cannot be invented.

Run it before bin/axum-sql-columns, which adds new columns; then
bin/axum-fixture-checks, which mends fixtures the new CHECKs refuse.

Usage:
  bin/axum-sql-constraints [--stamp YYYYMMDDHHMMSS] [--word MAP]... [--rename MAP]... --all|<slug>...
  bin/axum-sql-constraints --check --all        # CI drift check (non-zero on drift)
  bin/axum-sql-constraints --root DIR --all     # a copy of the repo at DIR

  --word <slug>:<table>.<column>:<old>=<new>    what a stored word becomes
  --rename <slug>:<table>.<old>=<new>           a column renamed in sql/
  Tables are named as in sql/. The default stamp is today at midnight,
  or a minute after the crate's last migration.
```

<h2 id="axum-tests-main"><code>bin/axum-tests-main</code></h2>

```text
bin/axum-tests-main — fold each Axum crate's integration tests into one binary, tests/main.rs.

Cargo builds every `tests/*.rs` file as its own test binary, each linking the crate and
its whole dependency graph again. One binary links once and runs every test in one
process, which is much faster to build. This tool makes `tests/main.rs` that one
binary:

  tests/mod.rs           renamed to tests/main.rs (378 crates: it already declared every
                         test module, so only the name changes)
  tests/<name>.rs        in a crate with several top-level test files, each becomes
                         `mod <name>;` in a new tests/main.rs; `engine_tests.rs`, whose
                         only item was `mod engine;`, is replaced by `mod engine;`

  Cargo.toml             `autotests = false` and one `[[test]]` named `main`, so Cargo does
                         not also build each module file as a binary of its own

Every module keeps its own `#![forbid(unsafe_code)]`, which is allowed at the top of a
module; main.rs carries the crate root's. Idempotent.

Usage:
  bin/axum-tests-main <slug>...          # named forms
  bin/axum-tests-main --all              # every form's Axum crate
  bin/axum-tests-main --check --all      # CI drift check (non-zero on drift)
```

<h2 id="benchmark-engines"><code>bin/benchmark-engines</code></h2>

```text
bin/benchmark-engines — microbenchmark every HTML front-end's scoring engine.

For each form with examples/personas.json, loads the engine headless (the same
loader as bin/test-engines and bin/test-personas), then times its grader over
the persona states: a warm-up pass, then repeated passes until at least
--budget ms (default 100) have elapsed, then reports the mean microseconds
per grade. Forms run one at a time, so timings do not contend.

Output: one line per form (mean µs per grade, grades per second), then the
fleet summary (median, 95th percentile, slowest ten). With --tsv the per-form
rows are tab-separated for a spreadsheet or diff.

Absolute numbers depend on the machine and Node version; compare runs from the
same machine. --max-us N makes the tool exit 1 if any form's mean exceeds N µs,
a coarse guard against an accidentally quadratic engine (default: report only).

Usage: bin/benchmark-engines [--budget MS] [--tsv] [--max-us N] [--all|<slug>...]
```

<h2 id="benchmark-gates"><code>bin/benchmark-gates</code></h2>

```text
bin/benchmark-gates — time the cheap, fleet-wide drift gates, several runs each.

BENCHMARKS.md claims the whole cheap set runs in about ten seconds. This measures it:
each gate is run --runs times (default 5, after one untimed warm-up), and the table
reports min, median and max wall-clock seconds plus the exit status. Run it on an
otherwise idle machine; numbers are only comparable on the same machine.

Gates that need a database, a browser or a Rust toolchain are not included (see
BENCHMARKS.md, "Gates not timed here").

Usage:
  bin/benchmark-gates [--runs N] [--markdown] [--max-total SECONDS]
--markdown prints a table ready to paste into BENCHMARKS.md. --max-total makes the
tool exit 1 if the sum of the medians exceeds SECONDS (a regression guard).
```

<h2 id="browser-color-scheme-refactor"><code>bin/browser-color-scheme-refactor</code></h2>

```text
bin/browser-color-scheme-refactor — every front-end uses the browser's light/dark setting.

Applies spec.md §5 ("Light and dark follow the browser"): with no theme saved in
localStorage, the UI uses `dark` when the browser prefers a dark colour scheme
(`prefers-color-scheme: dark`) and `light` otherwise. A saved choice always wins.

What it changes, per form:

  front-end-with-html/index.html, dashboard.html
                          the blocking inline <head> script falls back to `dark`
                          when no theme is saved and the browser prefers dark
  front-end-with-html/js/theme-select.js
                          the saved-theme fallback is the browser's scheme (not
                          a fixed `light`), and the page follows the OS setting
                          live while no theme is saved
  front-end-with-svelte/src/routes/<kebab>/+layout.svelte
                          ThemePicker `detectFromSystem: true` (saved theme,
                          then the system scheme, then the default); superseded
                          by bin/svelte-lily-theme-picker-0-4, whose native
                          "Follow this device" option does the same

A form already moved is skipped, so the tool can be rerun. A form without the
swappable theme stylesheet (see bin/html-theme-locale-select-refactor) is left
alone.

Usage:
  bin/browser-color-scheme-refactor [--all|<slug>...]   # apply
  bin/browser-color-scheme-refactor --check [--all|<slug>...]  # CI drift check
```

<h2 id="browser-storage-namespace"><code>bin/browser-storage-namespace</code></h2>

```text
bin/browser-storage-namespace — every front-end storage key starts with its form's slug.

Per [`spec/form-namespacing/`](../spec/form-namespacing/), each form is fully
namespaced by its slug. Every form on the public site shares one origin, so
`localStorage` and `sessionStorage` are shared too: a form that saves its theme
under another form's key, such as `quick-sequential-organ-failure-assessment.theme.v1`,
silently changes that other form's theme. Most such keys were copied with a
reference form's code and never renamed.

A storage key has the shape `'<prefix>.<name>.v<N>'`. In each form's
`front-end-with-html/` and `front-end-with-svelte/` (sources, tests and docs;
not `node_modules/`, `.svelte-kit/` or `build/`) the tool rewrites every key whose
prefix is not the form's own slug to `'<slug>.<name>.v<N>'`.

Shared family keys are the exception. Related forms deliberately share them to
hand data from one form to the next, and they are namespaced by the family
name. They are listed in `FAMILY_KEYS` and left alone.

The tool is idempotent. `--check` is the CI drift detector.

Usage:
  bin/browser-storage-namespace <slug>...        # named forms
  bin/browser-storage-namespace --all            # every form
  bin/browser-storage-namespace --dry-run --all  # show what would change
  bin/browser-storage-namespace --check --all    # CI drift check (non-zero on drift)
```

<h2 id="clean"><code>bin/clean</code></h2>

_No header documentation._

<h2 id="clinical-use-notice"><code>bin/clinical-use-notice</code></h2>

```text
bin/clinical-use-notice -- put the "not for clinical use" notice on every page.

Per spec/clinical-use-notice/index.md. For each form it adds the same notice to:

  front-end-with-html/*.html       an <aside class="clinical-use-notice"> after the
                                   page header
  front-end-with-html/css/style.css, css/dashboard.css
                                   its rules, once
  front-end-with-svelte/src/routes/<slug>/+layout.svelte
                                   the same <aside> above every page
  front-end-with-svelte/src/lib/report/pdf-client.ts
                                   a short form at the top of every PDF page

Idempotent. The notice is not dismissible and is printed.

Usage:
  bin/clinical-use-notice --all|<slug>...
  bin/clinical-use-notice --check --all|<slug>...   # CI drift check (no writes)
```

<h2 id="consolidate-front-end-html"><code>bin/consolidate-front-end-html</code></h2>

```text
consolidate-html <slug> : merge legacy split HTML front-ends
   front-end-form-with-html/ + front-end-dashboard-with-html/
 into the canonical consolidated front-end-with-html/ layout.

 Deterministic and git-aware (uses git mv). Refuses to run unless the two
 legacy dirs exist and the canonical dir does not.
```

<h2 id="create-form"><code>bin/create-form</code></h2>

_No header documentation._

<h2 id="es-modules-decomment"><code>bin/es-modules-decomment</code></h2>

```text
One-shot cleanup (already applied): remove the now-stale IIFE / namespace /
classic-script comments left behind by the ES-module conversion (see
spec/es-modules.md) — "Wrapped in an IIFE; published via window.X", the
"Sibling files loaded as plain <script> tags …" preambles, and the "loaded as
a classic <script> … opened directly via file://" namespace-guard blocks.

Operates only on `//` line-comment blocks; JSDoc, code, and clean comment
paragraphs are left byte-identical (every changed line is a comment or blank).
Minimal diff: deletes fully-stale paragraphs and single lines, truncates
trailing stale sentences, and collapses orphaned blank lines. Idempotent — a
re-run over the already-cleaned tree changes nothing.

Usage: bin/es-modules-decomment [--apply] [file ...]   (default: dry-run)
```

<h2 id="es-modules-refactor"><code>bin/es-modules-refactor</code></h2>

```text
bin/es-modules-refactor — convert a form's `front-end-with-html/`
JavaScript from the classic `window.<Namespace>` global-sharing pattern to
native ES modules (`import` / `export` + `<script type="module">`).

See spec/es-modules.md for the decision, the source pattern, and the target
pattern. In short, each `js/*.js` file used to be an IIFE that published its
public symbols onto a per-surface `window.<Namespace>` object and consumed its
dependencies back off it, with the dependency graph encoded in the order of
classic `<script>` tags in the HTML. This tool:

  * drops the IIFE wrapper and `'use strict'` (modules are strict + scoped);
  * removes the namespace plumbing (`window.NS = window.NS || {}`,
    `const NS = window.NS`, publish lines, destructure-consume lines);
  * emits a trailing `export { … }` for each file's published symbols;
  * emits top-of-file `import { … } from './file.js'` for each consumed
    symbol, resolved through a per-form symbol -> file map;
  * rewrites `index.html` / `dashboard.html` to load a single module entry
    point (plus any standalone utility such as `table-export.js`);
  * preserves genuine `window.*` assignments that are not namespace plumbing
    (e.g. an entry exposing `window.gradeObjective` for the smoke test).

The transform is conservative: if a form uses a namespace idiom the tool does
not recognise, it ABORTS that whole form (leaves every file untouched) and
reports it, so a form is never left half-converted.

Usage:
  bin/es-modules-refactor <slug>...        # named forms
  bin/es-modules-refactor --all            # every form under forms/
  bin/es-modules-refactor --dry-run <slug> # show what would change
  bin/es-modules-refactor --check --all    # CI drift check (non-zero on drift)

Idempotent: a form already on ES modules (no namespace plumbing left) is a
no-op. --check implies --dry-run and exits non-zero if any form would change.
```

<h2 id="fill-full-stack-stubspy"><code>bin/fill-full-stack-stubs.py</code></h2>

```text
Fill stub back-end-with-axum/ AGENTS.md, plan.md, index.md files across all
forms.

Replaces files that contain the placeholder phrase "Not yet implemented." with
templated content describing the planned Rust JSON API back-end. Each form's
root index.md is read to extract the form's title and one-line description.
```

<h2 id="form-export-import-refactor"><code>bin/form-export-import-refactor</code></h2>

```text
bin/form-export-import-refactor — mechanically roll out wizard-level
JSON/XML/CSV/TSV export and JSON import to every HTML front-end that
matches the fleet's dominant `form-app.js` shape.

Reference implementation: forms/pre-operative-assessment-by-clinician
(see forms/AGENTS-front-end-html.md "Where wired..." for the contract).
This tool reproduces that hand-written change mechanically for every
other form whose form-app.js/index.html match the same idioms:

  1. `js/form-app.js` declares `let state = loadState();` and
     `let lastResult = null;` at module scope.
  2. `loadState()` has the shape
     `const fresh = <emptyFn>(); <merge loop>; return fresh;` inside its
     try block — the merge loop varies per form (some check typeof,
     some check arrays, some have field-specific logic) and is extracted
     verbatim, not reimplemented.
  3. `startOver()` has a `state = <emptyFn>();` line, and everything
     after it (in whatever order and whatever per-form functions that
     specific form calls) is the exact re-render sequence a fresh
     import should also run — extracted verbatim, not reimplemented.
  4. `index.html` has an exact
     `<script type="module" src="js/form-app.js"></script>` line.

Forms not matching all four idioms are left untouched and reported
under "SKIP (needs manual handling)" — the same escape hatch
bin/es-modules-refactor and bin/lily-html-refactor use for idioms a
mechanical pass should not guess at.

For each matched form, this tool:
  - Extracts loadState()'s merge loop into a new, separate
    `mergeIntoDefaults(parsed)` function (also used by JSON import, so
    both restore paths tolerate the same partial/foreign-shaped input);
    rewrites loadState() to call it.
  - Inserts a `window.__FORM_STATE__ = { slug, getState, setState }`
    block after `let lastResult = null;`, whose `setState` reuses
    startOver()'s exact post-reset tail.
  - Vendors js/form-export.js and js/form-import.js (byte-identical
    across every form, like js/table-export.js) into the form's js/.
  - Adds the two forms' <script type="module"> tags to index.html,
    right after the form-app.js entry tag.

Usage:
    bin/form-export-import-refactor [--check] [--dry-run] [--all|<slug>...]

--check reports which forms would change / are skipped, and exits
non-zero if any change is pending (CI drift detector). --dry-run shows
per-form status without writing. Default (no flags): apply. Idempotent:
a form already carrying `window.__FORM_STATE__` is left alone.
```

<h2 id="form-number-range-guard"><code>bin/form-number-range-guard</code></h2>

```text
bin/form-number-range-guard — refuse to grade a number outside its own min/max.

bin/form-number-range-guard [--check] --all|<slug>...

A number input's min and max are only hints: every form sets novalidate and
grades from a click or its own submit handler, so a value typed in the wrong
unit was scored as if it were real. This installs one guard on both front ends.
It listens in the capture phase, so it runs before the page's own handler, and
when a number is out of range it stops the submit and says which.

  HTML     js/range-check.js, loaded by index.html before the page's own modules
  Svelte   src/lib/components/ui/RangeGuard.svelte, in the form's +layout.svelte

A form's range is therefore its input's min and max: widen them to accept more.
--check lists every form without the guard, or with a stale copy, and exits 1.
```

<h2 id="form-restore-banner-refactor"><code>bin/form-restore-banner-refactor</code></h2>

```text
bin/form-restore-banner-refactor — mechanically roll out the wizard
restore banner (js/restore-banner.js) to every HTML front-end already
migrated by bin/form-export-import-refactor.

Reference implementation: forms/pre-operative-assessment-by-clinician.
The restore banner tells the user a previous draft was restored from
localStorage on page load, rather than silently repopulating fields with
no explanation ("restore banner on load", the still-open half of
tasks.md's Autosave item). It reads window.__FORM_STATE__.hadDraftAtLoad,
so it depends on that contract already existing — this tool only targets
forms bin/form-export-import-refactor has already touched (detected by
`__FORM_STATE__` being present in form-app.js).

For each matched form, this tool:
  - Inserts a `hadDraftAtLoad` boolean, captured from localStorage before
    loadState() reads it, right before `let state = loadState();`.
  - Adds `hadDraftAtLoad,` to the `window.__FORM_STATE__` object literal,
    right after its `slug:` line.
  - Vendors js/restore-banner.js (byte-identical across every form, like
    js/form-export.js) into the form's js/.
  - Adds `<script type="module" src="js/restore-banner.js"></script>` to
    index.html, right after the js/form-import.js entry.

Forms not already carrying `window.__FORM_STATE__`, or already carrying
`restore-banner.js`, are left untouched.

Usage:
    bin/form-restore-banner-refactor [--check] [--dry-run] [--all|<slug>...]

--check reports which forms would change, and exits non-zero if any
change is pending (CI drift detector). --dry-run shows per-form status
without writing. Default (no flags): apply. Idempotent.
```

<h2 id="forms-as-kebab-case"><code>bin/forms-as-kebab-case</code></h2>

_No header documentation._

<h2 id="forms-as-pascal-case"><code>bin/forms-as-pascal-case</code></h2>

_No header documentation._

<h2 id="forms-as-snake-case"><code>bin/forms-as-snake-case</code></h2>

_No header documentation._

<h2 id="forms-as-tsv"><code>bin/forms-as-tsv</code></h2>

_No header documentation._

<h2 id="forms-shard"><code>bin/forms-shard</code></h2>

```text
bin/forms-shard <index> <total> — print the form slugs assigned to one
 shard of a deterministic split of all forms into <total> groups.

 Slugs come from bin/forms-as-kebab-case (sorted). Form N (0-based) goes to
 shard (N mod total). Used by CI matrix jobs to parallelize per-form work
 (cargo, npm) across runners.

   bin/forms-shard 0 8      # first of eight shards

 <index> is 0-based and must satisfy 0 <= index < total.
```

<h2 id="generate-api-transcripts"><code>bin/generate-api-transcripts</code></h2>

```text
bin/generate-api-transcripts — record a real `examples/api-create.http`
transcript (POST-then-GET against the live `patient` endpoint) for every
Axum crate with the fleet's uniform `controllers/patient.rs` shape.

tasks.md's "API transcripts per form" item asks for a *recorded*
request/response against the seeded crate, not a reimplemented/faked
one — same fidelity rule this repo already applies to CSV/TSV export
samples (bin/generate-export-samples drives the real wizard rather than
reimplementing its serialiser). So this tool actually runs each crate:
drop and recreate its database, migrate it with the axa CLI (`db
migrate`), start the real server (`start`), POST a real request, GET it
back, capture both real HTTP transcripts, stop the server.

Its field parsing and value synthesis were copied from the retired
bin/loco-integration-test-rollout, so the POSTed body matches what the
crates' integration tests send and assert; this script does not re-decide
what a realistic patient record looks like.

Scoped to crates with `controllers/patient.rs` (336/360 fleet-wide,
as surveyed when the integration tests were written) -- the same
controller/`Params` shape those tests use. A crate with a
differently-shaped or absent patient controller (e.g. this repo's own
"gold reference", `cardiology-request`, whose only controller is a
hand-named `RequestParams` on its main table) is SKIPped, not guessed
at -- recording a meaningful transcript for those needs its own,
per-crate scoping pass, not a generic patient-table body.

This is SLOW: each crate needs its own migrate + a real `cargo run ...
start` (a fresh compile if not already built) + a POST/GET + shutdown
-- expect tens of seconds per crate even warm, not milliseconds. Not a
CI gate; a manual, occasional generator. `--jobs N` runs N crates at
once, each on its own port and database.

Usage:
    bin/generate-api-transcripts [--check] [<slug> ...]

--check reports which forms would change (by re-running the capture and
diffing with ids and timestamps masked, since a fresh row always gets
new ones), exits non-zero if any are pending. Default: capture and
write. The transcript always shows the crate's default port, whatever
port the run used.

Requires a Postgres where PGUSER can create databases, reached through
PGHOST, PGPORT and PGUSER (default 127.0.0.1, 5432, postgres; see
CONTRIBUTING.md's scratch-Postgres recipe). Each crate gets a fresh
database named after its `defaults()` database plus `_transcript`.
```

<h2 id="generate-axum-deny-configpy"><code>bin/generate-axum-deny-config.py</code></h2>

```text
bin/generate-axum-deny-config.py — Write forms/<slug>/back-end-with-axum/deny.toml.

Every Axum crate shares the same `axa` 0.31 dependency pin and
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
```

<h2 id="generate-changelog-and-examplespy"><code>bin/generate-changelog-and-examples.py</code></h2>

```text
bin/generate-changelog-and-examples.py — Scaffold CHANGELOG.md and examples/.

For every form under forms/ this script ensures:

- forms/<slug>/CHANGELOG.md (Keep-a-Changelog 1.1.0 stub, semver policy)
- forms/<slug>/examples/AGENTS.md, index.md, README.md (skeleton)
- forms/<slug>/examples/assessment.json (a filled-form JSON fixture derived from
  sql/ — type-defaulted, CHECK-constraint aware)
- forms/<slug>/examples/fhir-bundle.json (a FHIR R5 Bundle of type=collection
  composed by wrapping every resource under forms/<slug>/fhir/r5/*.json)

Idempotent. Re-running with no upstream schema change is a no-op (same bytes).
The CHANGELOG.md is never overwritten if it already exists with non-default
content (we only write the stub the first time).

Usage:
  bin/generate-changelog-and-examples.py                 # all forms
  bin/generate-changelog-and-examples.py <slug> [...]    # only named forms
  bin/generate-changelog-and-examples.py --check         # exit nonzero on drift
```

<h2 id="generate-export-samples"><code>bin/generate-export-samples</code></h2>

```text
bin/generate-export-samples — generate examples/export-sample.csv and
 examples/export-sample.tsv per form, matching that form's typical persona
 (examples/personas.json's first entry), by actually driving the real
 wizard through a headless browser: load index.html, inject the persona's
 state via window.__FORM_STATE__.setState(), click the real "Download
 CSV"/"Download TSV" buttons js/form-export.js injects, and save the real
 downloaded content. Guarantees fidelity to the actual export feature
 rather than reimplementing its CSV/TSV serialisation a second time.

 Scoped to forms with both js/form-export.js wired
 (bin/form-export-import-refactor) and a real examples/personas.json.
 A named form must be eligible. A browser error or missing, empty or
 malformed download fails both generation and checking.

 Usage:
   bin/generate-export-samples [--check] [<slug> ...]

   --check     report which forms would change; exit 1 if any pending
   <slug> ...  restrict to the named forms (default: every eligible form)

 Requires e2e/ deps installed (cd e2e && pnpm install --frozen-lockfile) and browsers
 (cd e2e && pnpm exec playwright install chromium).
```

<h2 id="generate-form-skillspy"><code>bin/generate-form-skills.py</code></h2>

```text
bin/generate-form-skills.py — Generate forms/<slug>/skills/ per form.

Writes two Claude Code Skills per form, mirroring the repo-root pair
(`form-examples-skill` / `form-examples-maintainer-skill`) but scoped to
one form:

- forms/<slug>/skills/<slug>-skill/SKILL.md
  End-user-facing: what the form measures, its scoring instrument and
  categories, and where to find its worked examples/personas.
- forms/<slug>/skills/<slug>-maintainer-skill/SKILL.md
  Implementation-facing: this form's directory layout, engine
  reference, and its own verify-gate commands.

Content is derived from each form's own index.md and AGENTS.md (title,
first paragraph, "Scoring system"/"Scoring engine" section, "Verify"
fenced command block) plus which artefact directories actually exist on
disk. Generated artefact: do not hand-edit. Idempotent — re-running with
no upstream change is a no-op (same bytes).

Usage:
  bin/generate-form-skills.py            # generate for every form
  bin/generate-form-skills.py <slug> ... # generate only the named forms
  bin/generate-form-skills.py --check    # exit non-zero if any skill would change
```

<h2 id="generate-forms-tsvpy"><code>bin/generate-forms-tsv.py</code></h2>

```text
bin/generate-forms-tsv.py — Generate forms.tsv from the forms/ directory.

forms.tsv is the case-conversion lookup table read by bin/forms-as-kebab-case,
bin/forms-as-snake-case, and bin/forms-as-pascal-case (hence by bin/test and
every tool that iterates the form slugs). Each row is three tab-separated
columns derived mechanically from a form's directory name:

    <kebab-case>        <snake_case>    <PascalCase>

Rows are the sorted list of immediate sub-directories of forms/ that are real
form projects (they contain an index.md), excluding shared support dirs such
as lily-spec/, lily-svelte-spec/, doc/, and fhir/.

Generated artefact: do not hand-edit. Idempotent — re-running with no upstream
change is a no-op (same bytes).

Usage:
  bin/generate-forms-tsv.py          # rewrite forms.tsv to match forms/
  bin/generate-forms-tsv.py --check  # exit non-zero if forms.tsv is stale
```

<h2 id="generate-llms-txtpy"><code>bin/generate-llms-txt.py</code></h2>

```text
bin/generate-llms-txt.py — Generate forms/<slug>/llms.txt per form.

Writes each form's llms.txt in the llmstxt.org format: an H1 title, a
one-paragraph blockquote summary (both drawn from the form's index.md),
and a Docs section linking the form's key artefacts. The file gives LLM
agents a compact, curated entry point into the form directory.

Generated artefact: do not hand-edit. Idempotent — re-running with no
upstream change is a no-op (same bytes).

Usage:
  bin/generate-llms-txt.py            # generate for every form
  bin/generate-llms-txt.py <slug> ... # generate only the named forms
  bin/generate-llms-txt.py --check    # exit non-zero if any llms.txt would change
```

<h2 id="generate-persona-dashboard-samplespy"><code>bin/generate-persona-dashboard-samples.py</code></h2>

```text
Generate dashboard sample-report rows from examples/personas.json.

Each *-test-result form's clinician dashboard shows synthetic sample rows
(front-end-with-html/js/data.js and the parallel
front-end-with-svelte/src/lib/data/sample-reports.ts) so it has something
to display when the back end is offline. Those rows were previously
hand-authored independently of examples/personas.json, so they could (and
occasionally did) disagree with what the actual scoring engine would grade
for a similarly-described case. This generator derives one dashboard row
per persona directly from that persona's `state` and computed `expected`
grade, so the dashboard and the persona oracle can never disagree.

Scope: the *-test-result form family (see generate-persona-fhir-bundles.py
for the fleet-wide shape verification this reuses). Both stacks' ReportRow
shape is read from front-end-with-svelte/.../engine/types.ts (the
authoritative source; front-end-with-html/js/dashboard-types.js's JSDoc
`@typedef` is a hand-kept mirror of the same interface) — field order is
preserved exactly as declared there, since a few forms interleave a
domain-specific field (e.g. dexa-bone-density-test-result's `lowestTScore`,
`whoClassification`) between the generic ones rather than appending it.

Field mapping:
  id                          synthetic <PREFIX>-2026-NNNN, PREFIX read from
                               the form's own existing data.js (no fleet-wide
                               naming rule; every form picked its own)
  patientName                 cycled from a shared synthetic name pool
  reportStatus / reportedDate persona.state (present in every form in this
                               family)
  resultClassification / abnormalitySeverity / followUpUrgency /
  reportCompletenessPercent   persona.expected (the four-axis grade)
  flagCount                   len(persona.expected.flags)
  any other field             persona.state[<same camelCase name>] — every
                               form in the family was confirmed to carry a
                               same-named key in its persona state

Usage:
    bin/generate-persona-dashboard-samples.py [--check] [--all|<slug>...]

With no slugs and no --all, defaults to every *-test-result form under
forms/. --check reports drift without writing (CI drift detector).
```

<h2 id="generate-persona-fhir-bundlespy"><code>bin/generate-persona-fhir-bundles.py</code></h2>

```text
Generate per-persona FHIR R5 Bundles from examples/personas.json.

For each persona in a form's examples/personas.json, builds a FHIR R5
Bundle (type = collection) reflecting that persona's actual filled `state`
and computed `expected` grade. This is richer than examples/fhir-bundle.json
(generated by generate-changelog-and-examples.py), which wraps the generic,
type-defaulted fhir/r5/*.json templates and carries the same placeholder
values regardless of which persona a reader has in mind.

Scope: the *-test-result form family, whose sql/ all share one shape —
patient, clinician, a single main <slug>_result table, and a
<table>_grade / _grade_rule / _grade_flag triad (Phase 13's "shared
shape", verified fleet-wide 2026-09-06). Reuses
bin/fhir-r5/generate-fhir-r5-representations.py's SQL column parser and
value-typing helpers, substituting persona state/expected values in place
of its generic guess_fhir_value() placeholders. A column and a persona field match
when they are the same without underscores and case, as in `ca19_9` and `ca199`.

Mapping (deliberately not fhir-r5's per-entity classify_table() — this is a
different, persona-driven artefact, not a schema-level template):
  patient / clinician  -> Patient / Observation, copied unchanged from
                          fhir/r5/*.json (personas do not vary these fields
                          in this form family)
  main <slug>_result    -> Observation, one component per column with a
                          non-empty persona.state value (an unanswered `''`
                          / `null` field, or a column with no persona field, is
                          omitted, not fabricated)
  <table>_grade         -> ClinicalImpression summary built from
                          persona.expected's four-axis fields
  <table>_grade_rule    -> one DetectedIssue per persona.expected.firedRules
  <table>_grade_flag    -> one DetectedIssue per persona.expected.flags

Output: examples/personas-fhir/<NN>-<slugified-persona-name>.json, one file
per persona, plus the standard AGENTS.md/index.md/README.md doc trio for
the new directory.

Usage:
    bin/generate-persona-fhir-bundles.py [--check] [--all|<slug>...]

With no slugs and no --all, defaults to every *-test-result form under
forms/. --all is a synonym (this generator supports only that family so
far). --check reports drift without writing (CI drift detector).
```

<h2 id="generate-specpy"><code>bin/generate-spec.py</code></h2>

```text
bin/generate-spec.py — Scaffold forms/<slug>/spec/index.md per form.

For every directory under forms/ that contains an index.md, ensure a
spec/ directory exists holding index.md (the living domain spec) plus a
README.md symlink — the form-level counterpart to the top-level system
spec. (Older forms used a single `spec.md` file; the gold standard is
now the `spec/` directory.)

The per-form spec is a HAND-MAINTAINED living document: it is the
source of truth for behaviour, updated before code changes
(spec-driven development). This tool therefore only SCAFFOLDS:

- default: write spec/index.md only where it is missing or empty
  (seeded from index.md), and repair a missing README.md symlink;
- --force: deliberately regenerate the named forms' spec/index.md
  from the template, overwriting hand edits (requires explicit slugs);
- --check: exit non-zero if any form lacks a non-empty spec/index.md
  or its README.md symlink. Hand-edited content is never "drift".

Usage:
  bin/generate-spec.py                    # scaffold all missing specs
  bin/generate-spec.py <slug> ...         # scaffold only the named forms
  bin/generate-spec.py --force <slug> ... # regenerate named forms (overwrite)
  bin/generate-spec.py --check            # structural check, no writes
```

<h2 id="generate-tools-docpy"><code>bin/generate-tools-doc.py</code></h2>

```text
bin/generate-tools-doc.py — Generate docs/tools.md from bin/ tool headers.

Every tool in bin/ documents itself in a leading header: a module docstring
(Python), a block comment (Node) or a run of `#` comment lines (shell).
This script reads those headers without executing the tools and renders a
single reference page, docs/tools.md.

Generated artefact: do not hand-edit. Idempotent.

Usage:
  bin/generate-tools-doc.py          # write docs/tools.md
  bin/generate-tools-doc.py --check  # exit non-zero if docs/tools.md is stale
```

<h2 id="given-family-names"><code>bin/given-family-names</code></h2>

```text
bin/given-family-names — call the two parts of a person's name given_name and
family_name in every layer, never first_name and last_name.

bin/given-family-names [--check] [--root DIR] --all|<slug>...

Which part comes first depends on the culture, so "first" and "last" are wrong for
many people. A form that asks for the two parts must store the two parts: the API
cannot see that one is missing when the database has a single name column.

  browser      restore pre-rename draft and import keys in both standalone apps
  names        firstName, first_name, givenNames, given_names, forenames become
               givenName, given_name; lastName, last_name, surname become familyName,
               family_name; with any prefix (childFirstName), in the front ends,
               examples, docs, sql/ and crates
  labels       "First name" becomes "Given name", "Last name" becomes "Family name"
  sql/         in a form whose front end asks for the two parts, the patient's single
               name column (and SPLIT below) becomes given_name and family_name
  crate        the same, in the models, controllers, fixtures and tests, with one new
               migration, <stamp>_given_family_names; earlier migrations never change,
               because a database may have run them. A stored single name moves to
               family_name, because no rule can divide it; given_name starts blank, so
               a person can put it right

Not changed: a form that asks for one full name; a clinician's name, unless SPLIT lists
it; and SKIP and KEEP_LABELS below. Afterwards regenerate what is derived from sql/.

--check lists what is left, and exits 1 if there is any.
```

<h2 id="html-date-time-picker-vendor"><code>bin/html-date-time-picker-vendor</code></h2>

```text
bin/html-date-time-picker-vendor -- add js/date-time-picker.js, the fifth
Lily helper's hand-authored HTML-side implementation, to every form's
front-end-with-html/js/.

Unlike the other four HTML helpers (theme-select, locale-select,
text-size-picker, share-picker), this file is byte-identical across every
form: date-time-picker needs no per-form storage key (spec: it has no
persistence at all -- a date is data, not a preference), so there is
nothing to template per-slug.

Deliberately vendor-only: this does NOT wire date-time-picker.js into any
index.html/dashboard.html, and does NOT touch the existing .date-input /
<input type="date"> convention any form currently uses. See
bin/svelte-date-time-picker-vendor for the Svelte-side equivalent and the
full rationale (a hand-rolled calendar dialog has weaker
assistive-technology support than the native date input every form
already uses -- swapping fields is a separate, unstarted decision).

Usage:
  bin/html-date-time-picker-vendor --check   # CI drift check (no writes)
  bin/html-date-time-picker-vendor --apply   # write changes

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="html-error-message-contrast-fix"><code>bin/html-error-message-contrast-fix</code></h2>

```text
bin/html-error-message-contrast-fix — fix fleet-wide semantic-colour
text-contrast bugs in front-end-with-html/css/style.css.

Found via bin/test-e2e --html --all (355 forms), in two waves:

1. `--color-danger: var(--color-error);` — 352/355 forms alias the
   danger/error text colour directly to the raw Lily brand token
   (oklch(71% 0.194 13.428) = #ff627d, 2.88:1 against white; WCAG AA
   needs 4.5:1). 18 forms failed axe's color-contrast check outright
   (the rest carry the identical latent bug, just not visibly rendering
   an error message at this smoke test's default page state). Fixed by
   overriding --color-danger to a darkened shade of the same hue
   (#b24457, 5.44:1). --color-danger-bg (a light background tint) and
   --color-error itself (used correctly elsewhere, e.g. borders/icons)
   are untouched.

2. Re-running the sweep after (1) found 10 forms still failing — a
   second, parallel bug: `color: var(--color-success)` (350/355 forms,
   same "raw brand token as text" pattern, e.g. the
   `.step-list-item[data-status="finished"]` badge: #00d390 on its own
   #dff8eb tint, 1.75:1) and `--color-warning` used as a white-text
   button/badge fill (#fcb700, 1.76:1 for white text). --color-info
   wasn't caught failing by this particular smoke test, but shares the
   identical token-definition shape (oklch 74%/0.16/232.661, 2.22:1
   against white) and is fixed pre-emptively rather than left as the
   same latent bug for a future sweep to rediscover.

   First attempt at this got it wrong and was reverted before commit:
   overriding the raw --color-success/-warning/-info tokens directly
   (mirroring the --color-danger fix) also darkens
   `--color-success-bg: color-mix(in oklab, var(--color-success) 18%,
   var(--color-base-100))` — which derives from the SAME token — so the
   badge's own background got darker along with its text, undercutting
   the fix (verified live: #007e56 on the resulting #d7e7df was only
   3.97:1, still failing). --color-danger didn't have this problem
   because --color-danger-bg derives from the untouched --color-error,
   not from --color-danger itself. Fixed by also freezing
   --color-success-bg/--color-warning-bg to the *original* raw hex
   (not the token, which now points at the darkened value) wherever
   they're already defined, decoupling the background from the text
   override — then re-verified live against the actual rendered
   background, not just against plain white.

All darkened values, computed by scaling each token's sRGB channels
until crossing 4.5:1 against white, then confirmed live (Playwright +
axe-core) against each token's own actual rendered *-bg background:

  --color-danger:  #ff627d -> #b24457  (5.44:1 vs white; --color-danger-bg untouched)
  --color-success: #00d390 -> #007e56  (5.10:1 vs white; --color-success-bg frozen to the original #00d390)
  --color-warning: #fcb700 -> #8a6300  (4.66:1 vs white; --color-warning-bg frozen to the original #fcb700)
  --color-info:    #00bafe -> #0078a5  (4.96:1 vs white; no form defines --color-info-bg)

3. Re-running the full sweep after (2) left exactly 1 of 355 forms
   failing (biopsy-test-request): `.flag-category`/`.flag-action`
   (`color: var(--color-muted)`) inside `.flags li.flag-medium`
   (`background: var(--color-warning-bg)`) — #666668 on #eae1d1,
   4.41:1, off by 0.09. --color-muted itself
   (`color-mix(in oklab, var(--color-base-content) 62%,
   var(--color-base-100))`) is identical in 334/355 forms and reused
   for plain body/muted text everywhere, not just this one badge, so
   the same near-miss is latent fleet-wide (only this one form's
   default demo data happens to render a "medium" severity flag). Bumped
   the mix from 62% to 68% (kept as a relative color-mix() percentage,
   not a hardcoded hex, since --color-base-content is theme-swappable in
   these forms) — #666668 -> #58585b, 5.47:1 against the warning tint
   and *better* against white (7.09:1 vs 5.73:1 before), confirmed via
   the same oklab conversion used for the other three tokens.

4. White text on the "high" flag label's #ea580c is 3.55:1. Darkened to
   #c2410c (5.18:1) wherever it is a fill or a text colour, in style.css and
   dashboard.css. Borders keep #ea580c.

5. Theme CSS sets `display` on alerts and fields, which shows elements marked
   `hidden`. A style.css without a rule for them gets `[hidden]`.

6. Theme CSS gives `.checkbox-input` and `.radio-input` a fixed box, meant for
   the input. 71 forms have the class on the label too, so its text spilled over
   the next field. Every style.css gets a rule that frees the label.

7. --color-warning was #976d00, which is 4.21:1 on the warning tint. It is now
   #8a6300 (4.9:1).

8. The small text of a report's banner was see-through (`opacity: 0.8`), which
   took it under 4.5:1 on the tinted banner. It is now solid.

Usage:
  bin/html-error-message-contrast-fix [--check] [--dry-run]
```

<h2 id="html-helpers-chooser-rename"><code>bin/html-helpers-chooser-rename</code></h2>

```text
bin/html-helpers-chooser-rename -- rename the two HTML-side controls that
mirror the Lily Svelte helpers' naming: text-size-select -> text-size-chooser,
share-button -> share-chooser (dropping the old "-trigger" class in favour of
"-button", matching the upstream ShareChooser rename).

#theme-select / #locale-select are deliberately left untouched: those HTML
controls reuse the *catalog* Lily `.theme-select` / `.theme-select-option`
classes (a different, unrelated component family that the upstream helpers
rename explicitly did NOT touch), not the renamed helpers package.

What changes per form (front-end-with-html/):
  - index.html, dashboard.html -> every `text-size-select` / `share-button`
    substring (ids, classes, aria-controls, comments) renamed
  - css/style.css, css/dashboard.css -> same substring rename
  - js/text-size-select.js -> renamed to js/text-size-chooser.js (content
    substring-renamed too)
  - js/share-button.js -> renamed to js/share-chooser.js (content
    substring-renamed too)

Usage:
  bin/html-helpers-chooser-rename --check   # CI drift check (no writes)
  bin/html-helpers-chooser-rename --apply   # write changes

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="html-helpers-picker-rename"><code>bin/html-helpers-picker-rename</code></h2>

```text
bin/html-helpers-picker-rename -- rename the two HTML-side controls that
mirror the Lily Svelte helpers' naming: text-size-chooser -> text-size-picker,
share-chooser -> share-picker, matching the upstream rename
(lily-design-system commit "Rename *-chooser to *-picker to harmonize with
Adobe").

#theme-select / #locale-select are untouched: those HTML controls reuse the
*catalog* Lily `.theme-select` / `.theme-select-option` classes (a different,
unrelated component family the upstream helpers rename never touched), not
the renamed helpers package.

What changes per form (front-end-with-html/):
  - index.html, dashboard.html -> every `text-size-chooser` / `share-chooser`
    substring (ids, classes, aria-controls, script src, comments) renamed
  - css/style.css, css/dashboard.css -> same substring rename
  - js/text-size-chooser.js -> renamed to js/text-size-picker.js (content
    substring-renamed too)
  - js/share-chooser.js -> renamed to js/share-picker.js (content
    substring-renamed too)

Usage:
  bin/html-helpers-picker-rename --check   # CI drift check (no writes)
  bin/html-helpers-picker-rename --apply   # write changes

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="html-share-button-refactor"><code>bin/html-share-button-refactor</code></h2>

```text
bin/html-share-button-refactor -- add a fourth header control, a share
button, to every form's front-end-with-html/ (index.html + dashboard.html),
alongside locale-select, theme-select, and text-size-select.

Mirrors lily-design-system-svelte-helpers/lily-design-system-svelte-share-button
(see bin/svelte-share-button-refactor for the Svelte-side rollout and its
rationale for offering copy-link only, no social-network targets), adapted to
this repo's vanilla-JS HTML convention: a button that tries the native Web
Share API first, falling back to a small one-item list ("Copy link").

What changes per form (front-end-with-html/):
  - js/share-button.js -> new vanilla-JS module (vendored contract; no
    app-specific logic beyond the page's own title, read from <title>)
  - css/style.css, css/dashboard.css -> appends the `.share-button` baseline
    CSS once (same class hooks/visual language as the Svelte component, so
    both stacks look identical)
  - index.html, dashboard.html -> inserts a `.share-button` control right
    after the existing #text-size-select </select>, and a
    `<script type="module" src="js/share-button.js">` tag alongside the
    existing theme-select.js / locale-select.js / text-size-select.js tags

Usage:
  bin/html-share-button-refactor --check   # CI drift check (no writes)
  bin/html-share-button-refactor --apply   # write changes

Only touches forms whose header already has #text-size-select (the standard
shape produced by bin/html-text-size-select-refactor). Forms without one are
skipped and reported for hand migration.

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="html-text-size-select-refactor"><code>bin/html-text-size-select-refactor</code></h2>

```text
bin/html-text-size-select-refactor -- add a third header control, text-size-select,
to every form's front-end-with-html/ (index.html + dashboard.html), alongside the
existing locale-select and theme-select.

Mirrors lily-design-system-svelte-helpers/lily-design-system-svelte-text-size-select
(see bin/svelte-text-size-select-refactor for the Svelte-side rollout), adapted to
this repo's HTML convention: a native <select class="theme-select"> (reusing the
existing Lily theme-select styling, matching #locale-select/#theme-select), setting
`data-text-size` on <html> and persisting to localStorage.

What changes per form (front-end-with-html/):
  - js/text-size-select.js -> new vanilla-JS module (vendored contract; slug-
    namespaced localStorage key, mirrors js/theme-select.js / js/locale-select.js)
  - css/style.css, css/dashboard.css -> appends the `[data-text-size="..."]`
    font-size mapping once (no new select styling needed -- .theme-select /
    .theme-select-option are reused verbatim)
  - index.html, dashboard.html -> inserts a `#text-size-select` <label>+<select>
    right after the existing #theme-select </select>, and a
    `<script type="module" src="js/text-size-select.js">` tag alongside the
    existing theme-select.js / locale-select.js tags

Usage:
  bin/html-text-size-select-refactor --check   # CI drift check (no writes)
  bin/html-text-size-select-refactor --apply   # write changes

Only touches forms whose header has a `#theme-select` control (the standard
shape produced by bin/html-theme-locale-select-refactor). Forms without one
(the bespoke THEME_COLLISION_SLUGS pages, locale-select only) are skipped and
reported for hand migration.

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="html-theme-locale-select-refactor"><code>bin/html-theme-locale-select-refactor</code></h2>

```text
bin/html-theme-locale-select-refactor — build multi-theme CSS
infrastructure and add theme-select + locale-select controls to every
form's `front-end-with-html/` header (index.html + dashboard.html).

front-end-with-html/ previously shipped a single self-contained
css/style.css (own hardcoded design tokens) with no theme-switching at
all. This tool:

  1. Vendors the full Lily theme CSS catalogue (~45 standalone theme
     stylesheets, each inlining all Lily component CSS) from the pinned
     Lily checkout into css/themes/<name>.css. Re-synced on every run
     regardless of whether steps 2-4 below have anything left to do for a
     given form (copy_theme_css has its own idempotent size-compare skip)
     -- otherwise, once a form is fully patched by steps 2-4, this step
     would never run again and the vendored catalogue would go stale
     forever. See bin/svelte-theme-css-sync for the equivalent on the
     front-end-with-svelte side, which has no steps 2-4 to piggyback on.
  2. Aliases each form's own css/style.css and css/dashboard.css design
     tokens (--color-bg, --color-primary, etc.) onto the swappable
     theme's tokens (--color-base-100/200/300/content, --color-primary,
     --color-error, --color-warning, --color-success) — the same
     mapping front-end-with-svelte's app.css already uses — so switching
     #theme-select re-skins the whole page, not just the new controls.
     --color-primary-dark has no Lily equivalent and stays static.
  3. Inserts a swappable <link id="theme-stylesheet"> plus a small
     blocking inline FOUC-prevention script into <head>.
  4. Inserts a `.page-header-controls` block (locale-select then
     theme-select, before any existing header content) and two new
     `js/theme-select.js` / `js/locale-select.js` ES modules.

Both controls reuse the `theme-select`/`theme-select-option` Lily
classes (matching the front-end-with-svelte LocaleSelect convention —
see bin/svelte-locale-select-refactor). Presentation-only: locale-select
sets <html lang> and persists the choice; no message catalogue is wired
up — see docs/i18n.md for the deferred full-i18n rollout.

Usage:
  bin/html-theme-locale-select-refactor --check   # CI drift check (no writes)
  bin/html-theme-locale-select-refactor --apply   # write changes
  bin/html-theme-locale-select-refactor --lily-dir PATH --apply

Skips forms with no css/style.css (a handful of stub forms with no
front-end-with-html styling at all yet).

Permanently excludes THEME_COLLISION_SLUGS (see below): bespoke pages
whose own CSS defines classes that collide with real Lily component
names (`.card`, `.container`, `.panel`, `.progress`, `.select`, …) with
different HTML structure. Loading the swappable Lily theme there doesn't
just no-op — the theme's rules for those class names apply to the page's
unrelated elements (e.g. `--lily-text` leaking onto a `.card` that never
declared its own text colour), which can make body text unreadable.
These forms keep only the locale-select control, hand-styled locally, and
never get the swappable `#theme-stylesheet` link. Do not "fix" this by
re-running the tool on them — the exclusion is load-bearing, verified by
rendering in a browser (see forms/*/CLAUDE.md history around
bin/html-theme-locale-select-refactor's addition).

Idempotent: re-running on an already-refactored form makes no further
changes.
```

<h2 id="lily-html-refactor"><code>bin/lily-html-refactor</code></h2>

```text
bin/lily-html-refactor — mechanically refactor a form's
`front-end-form-with-html/` and/or `front-end-dashboard-with-html/`
to the Lily Design System HTML headless class contract.

Scope: HTML and JS class swaps only. CSS rewrites and semantic
restructuring (sectionCard → fieldset, radio-group restructure,
new step-list/validation wiring) are out of scope — the tool
reports those locations so a subagent pass can handle them.

See forms/AGENTS-front-end-html.md for the class contract and
forms/plan.md §7 Phase 2 for the rationale.

Usage:
  bin/lily-html-refactor <slug>            # one form
  bin/lily-html-refactor --all             # all forms in forms/
  bin/lily-html-refactor --dry-run <slug>  # show what would change
  bin/lily-html-refactor --check --all     # CI drift check (non-zero on drift)
  bin/lily-html-refactor --scope=form <slug>
  bin/lily-html-refactor --scope=dashboard <slug>

The tool is idempotent: re-running on an already-refactored form
makes no further changes.

--check implies --dry-run and exits non-zero if any safe swaps would
be applied. Risky lines (structural patterns the tool won't auto-fix)
are reported but do not fail --check, since they require subagent
attention rather than mechanical correction.
```

<h2 id="lily-svelte-refactor"><code>bin/lily-svelte-refactor</code></h2>

```text
bin/lily-svelte-refactor — mechanically refactor a form's
`front-end-form-with-svelte/` and/or `front-end-dashboard-with-svelte/`
toward the Lily Design System Svelte headless contract.

Scope: safe class-attribute swaps inside Svelte template / TypeScript /
TSX-like fragments AND a risky-pattern report listing old-style
components, imports, and markup that require a subagent rewrite (the
structural rewrite is too varied to mechanise — see Phase 5.4 pilot
commit for the canonical shape).

See forms/AGENTS-front-end-svelte.md for the class contract, the
component vocabulary, and the prop conventions; forms/plan.md §7
Phase 5 for the rationale.

Usage:
  bin/lily-svelte-refactor <slug>            # one form
  bin/lily-svelte-refactor --all             # all forms in forms/
  bin/lily-svelte-refactor --dry-run <slug>  # show what would change
  bin/lily-svelte-refactor --check --all     # CI drift check (non-zero on drift)
  bin/lily-svelte-refactor --scope=form <slug>
  bin/lily-svelte-refactor --scope=dashboard <slug>

The tool is idempotent: re-running on an already-refactored form makes
no further changes.
```

<h2 id="lily-svelte-status"><code>bin/lily-svelte-status</code></h2>

```text
bin/lily-svelte-status — Report each form's Lily Svelte conformance level.

Inspects every `forms/<slug>/front-end-with-svelte/` and emits a
status line:

  PASS    — canonical Lily UI components present (Form, Fieldset, Field,
            Button, ErrorSummary, Panel, Progress) AND no legacy
            SectionCard/SelectInput/TextArea/ProgressBar/StepNavigation.
  PARTIAL — emits Lily classes but retains legacy component filenames.
  EMPTY   — no real implementation (no src/lib/components/steps/ or
            placeholder +page.svelte only).
  TODO    — has implementation, no Lily conversion yet.

Usage:
  bin/lily-svelte-status                # full report
  bin/lily-svelte-status --counts       # just the totals
  bin/lily-svelte-status --slugs-only   # one slug per line, filterable by --status=<value>
  bin/lily-svelte-status --status=TODO  # only forms needing work
```

<h2 id="lily-svelte-sync"><code>bin/lily-svelte-sync</code></h2>

```text
bin/lily-svelte-sync — Snapshot Lily Svelte headless component specs into this repo.

Walks the Lily Svelte checkout at
~/git/lilydesignsystem/lily-design-system/lily-design-system-svelte-headless/components/
and copies each component's source files into forms/lily-svelte-spec/, then
records the pinned upstream commit hash and today's date in
forms/lily-svelte-version.md.

Lily Svelte is consumed as a *contract* at authoring time. There is no
runtime dependency on the upstream package — each form's local
`src/lib/components/ui/` mirrors the Lily API. See
forms/AGENTS-front-end-svelte.md §2 for context.

Per component, the following files are snapshotted:

  <Name>.svelte
  <Name>.stories.svelte   (if present)
  <Name>.test.ts          (if present)
  index.md                (if present, copied as <Name>.md)

Usage:
  bin/lily-svelte-sync                 # snapshot from default checkout
  bin/lily-svelte-sync --lily-dir PATH # alternate checkout
  bin/lily-svelte-sync --check         # verify snapshot matches the pinned commit (no writes)

Idempotent: re-running with no upstream change is a no-op.
```

<h2 id="lily-svelte-theme-locale-select-refactor"><code>bin/lily-svelte-theme-locale-select-refactor</code></h2>

```text
bin/lily-svelte-theme-locale-select-refactor -- migrate every form's
Svelte ThemeSelect/LocaleSelect from the old native-<select> pattern to the
new headless button+listbox pattern (lily-design-system-svelte-helpers'
lily-design-system-svelte-theme-select / -locale-select, vendored as a
contract -- see forms/AGENTS-front-end-svelte.md and
forms/lily-svelte-helpers-version.md).

What changes per form (front-end-with-svelte/):
  - src/lib/components/ui/ThemeSelect.svelte   -> rewritten (button + listbox)
  - src/lib/components/ui/LocaleSelect.svelte  -> rewritten (button + listbox)
  - src/lib/components/ui/ThemeSelectOption.svelte  -> deleted (no longer used)
  - src/lib/components/ui/LocaleSelectOption.svelte -> deleted (no longer used)
  - src/routes/<slug>/+layout.svelte -> ThemeSelect/LocaleSelect now manage
    their own <link>/data-theme/lang/dir/localStorage; the manual $state +
    $derived + $effect + <link> boilerplate is removed, and the components
    are called with themes/themesUrl/themeLabels (resp. locales/localeLabels)
    instead of iterating *Option children.
  - src/app.css -> baseline CSS for .lily-theme-select-*/.lily-locale-select-*
    appended once (headless: no default styling). Prefixed `lily-` because
    the vendored theme catalogue (static/themes/*.css) already claims the
    bare `.theme-select` / `.theme-select-button` / `.theme-select-option`
    class names for an unrelated picker-chip / native-select look -- reusing
    them verbatim (the literal upstream class hooks) visually breaks the
    control.

Usage:
  bin/lily-svelte-theme-locale-select-refactor --check   # CI drift check (no writes)
  bin/lily-svelte-theme-locale-select-refactor --apply   # write changes

Only touches forms whose +layout.svelte matches the standard shape produced
by the earlier bin/svelte-locale-select-refactor rollout. Forms with a
bespoke locale integration (currently just
medical-language-speaking-assessment-for-cymraeg, which drives LocaleSelect
from a shared i18n store) are skipped and reported for hand migration.

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="lily-sync"><code>bin/lily-sync</code></h2>

```text
bin/lily-sync — Snapshot Lily HTML headless component specs into this repo.

Reads HTML component files from the Lily checkout at
~/git/lilydesignsystem/lily-design-system/lily-design-system-html-headless/components/,
copies them into forms/lily-spec/, and records the pinned upstream commit
hash + today's date in forms/lily-version.md.

Lily is consumed as a *spec* at authoring time. There is no runtime
dependency on Lily — this tool is a doc-snapshotting helper so a
contributor can read the class/attribute contract without needing the
external checkout. See forms/AGENTS-front-end-html.md §2 for context.

Usage:
  bin/lily-sync                 # snapshot from default Lily checkout
  bin/lily-sync --lily-dir PATH # use a different Lily checkout location
  bin/lily-sync --check         # verify snapshot matches the pinned commit (no writes)

The tool is idempotent: re-running with no upstream changes is a no-op.
```

<h2 id="make-ci-minimum-supported-rust-version"><code>bin/make-ci-minimum-supported-rust-version</code></h2>

```text
bin/make-ci-minimum-supported-rust-version — check and test every Axum crate on
 the minimum supported Rust version (MSRV, N-2) and on the version after it (N-1),
 per spec/rust-msrv-n-minus-2/. Delegate of `make ci-minimum-supported-rust-version`
 (and its older name, `make test-minimum-supported-rust-version`).

 Each form's back-end-with-axum/ is its own workspace, so this runs
 `cargo check --all-targets` and `cargo test` in each one, once per toolchain.
 The MSRV is read from the first crate's `rust-version`; N-1 is that minor plus
 one. A toolchain that is not installed stops the run with the rustup command.
 Across all 383 crates this takes hours: name slugs to run a subset.

 Usage:
   bin/make-ci-minimum-supported-rust-version           # every form
   bin/make-ci-minimum-supported-rust-version <slug>…   # named forms
```

<h2 id="make-github-pages"><code>bin/make-github-pages</code></h2>

```text
bin/make-github-pages — publish formexamples.github.io/, per
 spec/monorepo-github-pages/. Delegate of `make github-pages`.

 This monorepo's GitHub Pages subproject (formexamples.github.io/) is
 maintained here, in-tree, like any other subproject. It is PUBLISHED by
 exporting its tree via `git subtree push` into the sibling, top-level,
 read-only repo github.com/FormExamples/formexamples.github.io — the single
 authoritative publisher for formexamples.com.

 Every deployment pins an immutable 40-character monorepo commit SHA
 (`source_rev`), passed explicitly to `deploy.yml` so the site workflow never
 checks out a floating branch. Push `main` before running this tool.

 Usage:
   bin/make-github-pages [--rev <40-hex-sha>]  # export + push + pinned deploy
   bin/make-github-pages --dry-run             # split only, don't push
```

<h2 id="migrate-sql-filenamespy"><code>bin/migrate-sql-filenames.py</code></h2>

```text
Full forward migration of every form's sql/ to the canonical
filename convention used by bin/test-form.

Canonical filename layout per form:

    00_create_extensions.sql                        -- CREATE EXTENSION pgcrypto
    01_create_function_set_updated_at.sql    -- trigger function
    02_create_table_patient.sql              -- canonical patient
    03_create_table_clinician.sql            -- canonical clinician
    04_create_table_<slug>.sql               -- per-form main assessment
    05_create_table_grade.sql
    06_create_table_grading_fired_rule.sql
    07_create_table_grading_additional_flag.sql
    (and any additional CREATE TABLE statements renumbered sequentially)

Actions per form:

- Overwrite the four canonical files with corrected content (the existing
  copies distributed across all 114 forms contain known syntax errors:
  the patient file is missing a comma, has a duplicate UPDATE comment, and
  a COMMENT refers to a renamed column; the clinician file has a trailing
  comma before `)` and references a non-existent `clinician_role` in its
  CHECK constraint).
- Delete the legacy `01_patient.sql` (conflicts numerically and
  semantically with the canonical `02_create_table_patient.sql`).
- Rename every remaining legacy `NN_<name>.sql` file that has a
  `CREATE TABLE` inside to `MM_create_table_<table>.sql`, where MM is
  sequential starting at 04, preserving the file order.
- Add the `.sql` extension to any `NN_create_table_*` files that are
  missing it.
- If `04_main.sql` exists (a consolidated copy of an older schema-flat.sql
  containing duplicated patient + assessment + grading blocks), split it
  on its `-- === <filename> === --` section markers, keep only the
  assessment + assessment_<section> blocks as individual per-table files,
  and discard the duplicated extensions / patient / grading blocks. Then
  delete `04_main.sql` and continue with the normal rename pass.

Idempotent. Safe to re-run.
```

<h2 id="mutation-test-axum"><code>bin/mutation-test-axum</code></h2>

```text
bin/mutation-test-axum — mutation-test one or more Axum crates with cargo-mutants.

 Runs `cargo mutants` over forms/<slug>/back-end-with-axum/ with the shared
 configuration in etc/cargo-mutants.toml. A mutant the crate's tests do not
 fail ("missed") marks logic no test pins. Needs the scratch Postgres the crate
 tests need (DB_URL set; see AGENTS/back-end-with-axum.md), and `cargo install
 cargo-mutants`. Slow: minutes to hours per crate, so this is a maintainer or
 nightly tool, never a per-push gate.

 Usage: bin/mutation-test-axum [--list] <slug>...
   --list   print the mutants without running any tests
 Output: forms/<slug>/back-end-with-axum/mutants.out/ (gitignored); the missed
 mutants are in missed.txt.
 Exit status: cargo-mutants' (0 all caught, 2 some missed, 3 timeouts, 4 baseline failed).
```

<h2 id="mutation-test-engines"><code>bin/mutation-test-engines</code></h2>

```text
bin/mutation-test-engines — mutation-test each HTML front-end's scoring engine against its personas.

`bin/test-personas` is the regression oracle for a scoring engine: a few realistic
filled states and the exact grade each must produce. This tool measures how good that
oracle is. It makes one small change at a time to the engine source (a mutant), runs
`bin/test-personas <slug>`, and expects it to fail. A mutant that still passes
*survived*: the personas do not pin that behaviour, so a real bug there would go
unnoticed.

Mutation operators (applied outside strings, template literals and comments):
  ===  <->  !==        ==  <->  !=
  >=   ->   >          <=  ->   <          >  ->  >=        <  ->  <=
  &&   <->  ||
  +    <->  -          (binary use only, spaced)
  true <->  false
  integer literal N -> N+1                   (not a digit run inside a name or decimal)

Files mutated, per form, in front-end-with-html/js/: every module except the UI,
export/import and vendored-helper ones (NOT_ENGINE), so grader.js, rules.js, flags.js,
oet-grader.js, flagged-issues.js and the like. Each file is restored from memory afterwards, even on Ctrl-C.

A mutant is *killed* if test-personas fails, errors or times out. Some survivors are
equivalent mutants (no observable change), so 100% is not the goal; the survivors
list is the work: each is either a missing persona or dead code.

Usage:
  bin/mutation-test-engines [--jobs N] [--survivors] [--min PERCENT] [--limit N] --all|<slug>...
  bin/mutation-test-engines --update-baseline --all     # record each form's score in etc/mutation-baseline.tsv
  bin/mutation-test-engines --check-baseline [--all|<slug>...]  # ratchet: fail if a form scores lower than recorded
  bin/mutation-test-engines --list-operators

The baseline is a ratchet: scores may rise (re-record them) but not fall, so a change
that weakens the personas, or adds engine logic they do not cover, is caught. With
--all, a form that has personas and is absent from the baseline also fails.
A 1-point tolerance absorbs a mutant-count shift.

Exit status: 1 if a form with personas scores under --min (default 0: report only).
```

<h2 id="node-current-version-set"><code>bin/node-current-version-set</code></h2>

```text
bin/node-current-version-set — apply spec/node-current-version/ fleet-wide.

The spec is a small, generic per-project checklist (deliberately phrased as
"if file X exists, then...", never "create X"): every existing package.json
gets an `engines.node` pin, every existing `.npmrc` gets `engine-strict=true`
so the pin can't silently become a no-op, every existing GitHub Actions
workflow's `node-version:` gets bumped, and any `.nvmrc`/`.tool-versions`
(none exist in this repo yet) would get the exact locally-installed patch
version. Nothing is ever created that doesn't already exist — that is the
spec's own scope, not an oversight.

This repo has no single Node project: there are 358 package.json files
(355 forms' front-end-with-svelte, one stray front-end-with-html, plus
e2e/ and formexamples.github.io/), so this scans the whole tree via
`git ls-files` rather than the forms/<slug> --all|<slug> pattern most bin/
tools use — there is no meaningful "one form" scope for a repo-wide
toolchain-version policy.

The target version is read from spec/node-current-version/index.md's
"Node current version is N." line, not hardcoded here, so re-running this
after the spec is bumped (mirroring bin/axum-msrv-set's pattern for Rust)
needs no code change.

Usage:
  bin/node-current-version-set              # apply fleet-wide
  bin/node-current-version-set --dry-run     # show what would change
  bin/node-current-version-set --check       # CI drift check (non-zero on drift)
```

<h2 id="normalize"><code>bin/normalize</code></h2>

_No header documentation._

<h2 id="oxford-spelling-sweep"><code>bin/oxford-spelling-sweep</code></h2>

```text
bin/oxford-spelling-sweep -- sweep hand-authored Markdown prose from
British -ise/-isation spelling to Oxford -ize/-ization spelling, per
spec/oxford-spelling/oxford-spelling.md.

Converts only Greek -izo-derived verbs (organise -> organize, standardise
-> standardize, ...); leaves English/French -ise roots alone (exercise,
promise, surprise, advise, comprise, otherwise, practise, precise,
concise, noise, disable, ...) per the spec's own exception list. The
convert list below was built by grepping every -is(e|ed|es|ing|ation|...)
word actually present in this repo's prose and classifying each one by
hand against the spec -- not a blind suffix regex, which would also catch
"disable", "precise", "raise", "supervisor", "pharyngitis", and code
identifiers like "resolvePromise" or "screeningImmunisations" (a JSON
field name, never prose).

Protects, per the spec's own sweep rules:
  - Fenced code blocks and inline code spans (their content is never touched).
  - Markdown link targets, i.e. the `(url)` part of `[text](url)`.
  - *Italic*/_italic_ spans, since this repo's citation-title convention
    cites publications in their own published spelling inside emphasis
    (e.g. CPOC's *Preoperative Assessment and Optimisation for Adult
    Surgery*) -- protecting all italics is safer than trying to detect
    "is this specifically a citation".

Scope: every form's index.md, AGENTS.md, CHANGELOG.md, plan.md, tasks.md,
doc/**/*.md, spec/**/*.md, and the same set of root-level docs (AGENTS.md,
CHANGELOG.md, index.md, plan.md, tasks.md, docs/**/*.md, arc42/**/*.md,
spec/**/*.md, AGENTS/**/*.md). Excludes generated/vendored snapshot
directories (forms/lily-spec/, forms/lily-svelte-spec/, llms.txt --
regenerate llms.txt separately via bin/generate-llms-txt.py after this).

Usage:
  bin/oxford-spelling-sweep --check   # CI drift check (no writes)
  bin/oxford-spelling-sweep --apply   # write changes
  bin/oxford-spelling-sweep --dry-run # show what would change

Idempotent: a converted file has nothing left to convert.
```

<h2 id="page-header-layout-refactor"><code>bin/page-header-layout-refactor</code></h2>

```text
bin/page-header-layout-refactor -- re-layout each HTML front-end's
page header so the title sits on the left and the nav link(s) + locale/theme
select controls sit on the right, instead of the controls row stacked above
the title.

What changes per form (front-end-with-html/):
  index.html, dashboard.html:
    Before:
      <div class="page-header-inner">
      <div class="page-header-controls no-print">
        ...locale-select / theme-select...
      </div>
        <h1>Title</h1>
        <p class="subtitle">Description</p>
        <p class="subtitle"><a href="...">Nav link -></a></p>   [optional]

    After:
      <div class="page-header-inner">
        <div class="page-header-bar">
          <div class="page-header-title">
            <h1>Title</h1>
            <p class="subtitle">Description</p>
          </div>
          <div class="page-header-controls no-print">
            <p class="subtitle page-header-link"><a href="...">Nav link -></a></p>   [optional]
            ...locale-select / theme-select...
          </div>
        </div>

    Whatever follows (progress/step-list on index.html; nothing on
    dashboard.html) is left untouched.

  css/style.css, css/dashboard.css:
    Appends a `.page-header-bar` / `.page-header-title` / `.page-header-link`
    rule block once, if not already present.

Only touches forms whose header matches the standard shape (exactly one
<h1>, exactly one plain <p class="subtitle">, at most one link
<p class="subtitle"><a ...>). Forms with a bespoke header (no
`<header class="page-header">`, e.g. the privacy-notice / tracker pages
predating the wizard template) are skipped and reported for hand migration.

Usage:
  bin/page-header-layout-refactor --check   # CI drift check (no writes)
  bin/page-header-layout-refactor --apply   # write changes

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="route-svelte-layout"><code>bin/route-svelte-layout</code></h2>

```text
route-svelte-layout <slug> : nest a form's SvelteKit routes under
 front-end-with-svelte/src/routes/<form-kebab-case>/  and prefix internal
 absolute route links (href / goto / redirect, plus the "/" home link) with
 /<slug>. /api/ fetch paths are left untouched. Idempotent (skips if routed).
```

<h2 id="sql-grade-provisional-columns"><code>bin/sql-grade-provisional-columns</code></h2>

```text
bin/sql-grade-provisional-columns — add `provisional` and `missing_items` to SQL grade tables.

Per `spec/incomplete-assessment/index.md` Rule 7, every form's SQL grade table
(table named `grade` or ending in `_grade`, excluding `*_grade_rule` and
`*_grade_flag`) stores:
  - `provisional BOOLEAN NOT NULL DEFAULT FALSE`
  - `missing_items JSONB NOT NULL DEFAULT '[]'::jsonb`

together with `COMMENT ON COLUMN` documentation, so a reader of the database
can tell whether a saved grade is provisional and which items were unanswered
without relying only on flag rows.

Idempotent. After applying, regenerate derived artefacts (`schema.sql`, `xml/`,
`fhir/r5/`, `protobuf/`, `openapi/`, `back-end-with-axum-setup`, and
`bin/axum-sql-columns`).

Usage:
  bin/sql-grade-provisional-columns [--check] [--all|<slug>...]
  bin/sql-grade-provisional-columns --help
```

<h2 id="sql-schema-namespace"><code>bin/sql-schema-namespace</code></h2>

```text
bin/sql-schema-namespace — put each form's sql/ objects in its own Postgres schema.

Per [`spec/form-namespacing/`](../spec/form-namespacing/), each form subproject
is fully namespaced by its slug. For `sql/` that is a Postgres schema named for
the form: the slug in snake_case, for example `pre_operative_assessment_by_clinician`.
Table names stay short (`patient`, `clinician`, `grade`) and the schema is the
namespace:

    CREATE SCHEMA IF NOT EXISTS pre_operative_assessment_by_clinician;
    CREATE TABLE pre_operative_assessment_by_clinician.patient (...);

A schema, rather than a `<slug>_` name prefix, because Postgres caps every
identifier at 63 bytes and silently truncates longer ones: prefixing would push
265 tables in 59 forms over the cap. The schema name is the snake slug in
full, even where it is longer than 63 bytes (two are: 64 and 70). Postgres
truncates it, as it does every long identifier, and every reference truncates
the same way. What must hold, per spec/postgresql-name-length/, is that no
two forms' schema names are the same within their first 63 bytes; the tool
refuses to run if they are.

For each form the tool writes `sql/00_create_schema.sql` and, in every other
numbered `sql/NN_*.sql` file, qualifies each reference to the form's own
tables, functions and domains with the schema:

    CREATE TABLE t / ALTER TABLE t / INSERT INTO t / DROP TABLE t
    REFERENCES t (...)
    ... ON t (...)                    CREATE INDEX, CREATE TRIGGER
    COMMENT ON TABLE t / COMMENT ON COLUMN t.c
    f(...)                            a function the form creates (set_updated_at)
    d                                 a domain the form creates, and its uses

Only SQL code is rewritten, never text inside a '...' string literal, a `--`
comment, or a `$$ ... $$` function body. A reference already qualified is
left alone, so the tool is idempotent. `sql/schema.sql` is generated; rebuild
it afterwards with `python3 bin/sql/generate-sql-combined.py`.

The generators that read `sql/` (XML, FHIR, protobuf, OpenAPI, the Axum tools,
the examples) accept an optional `schema.` qualifier and name entities by
the bare table name, so their output does not change.

This is an ongoing convention: run the tool on a new form's `sql/` (it writes
the schema file and qualifies what `bin/create-form` and hand authoring
produce). `--check` is the CI drift detector.

Usage:
  bin/sql-schema-namespace <slug>...        # named forms
  bin/sql-schema-namespace --all            # every form with sql/
  bin/sql-schema-namespace --dry-run --all  # show what would change
  bin/sql-schema-namespace --check --all    # CI drift check (non-zero on drift)
  bin/sql-schema-namespace --schema <slug>  # print a form's schema name
```

<h2 id="svelte-autosave-restore-fix"><code>bin/svelte-autosave-restore-fix</code></h2>

```text
bin/svelte-autosave-restore-fix — fix a real, fleet-wide bug in the
Svelte Autosave restore mechanism, and roll out the restore banner that
tells the user it worked.

**The bug** (found live, not assumed, while building the restore banner
on forms/glasgow-coma-scale as a second reference form after
forms/cardiology-request): every id-keyed store
(`loadForId(id, seed)` shape) has two independent defects that together
make "reload the page, get your draft back" silently fail on the (by far
most common) `/new` route:

  1. `id = $state('new');` -- the wizard page only calls `loadForId(id,
     seed)` when `store.id !== id`. Since a fresh `/new` visit's route id
     is the literal string `'new'`, this guard is false from the very
     first render, so `loadForId()` -- the ONLY place that reads a saved
     draft back out of localStorage -- never runs at all. A draft for
     `new` sits in localStorage untouched and is never restored.
  2. Even once (1) is fixed, the constructor's persistence `$effect`
     fires immediately on store construction (module import time) with
     the blank initial `data`, before the page's own effect gets a
     chance to call `loadForId()` -- clobbering a good draft with blank
     defaults moments before it would have been read back.

`forms/cardiology-request` already carries the correct pattern for both
(its own commit history documents finding and fixing this on itself in
2026-09-08); `forms/glasgow-coma-scale` did not, and neither does 306 of
the other 308 forms sharing the same loadForId(id, seed) store shape --
confirmed live: a filled field, reloaded, came back empty, with
localStorage itself already overwritten, before the fix; restored
correctly, with the new restore banner shown, after it.

For each matched form, this tool:
  - Store file: changes `id = $state('new')` to `id = $state('')` (with
    an explanatory comment); adds `#loaded`/`hadDraftAtLoad` fields;
    guards the persistence effect on `#loaded`; sets `#loaded = true` and
    `hadDraftAtLoad = raw !== null` inside `loadForId()`; resets
    `hadDraftAtLoad` in `reset()`.
  - Vendors RestoreBanner.svelte (byte-identical, built on the existing
    Alert.svelte headless component) into the form's
    src/lib/components/ui/, if not already present.
  - Wizard page (routes/**/[id]/+page.svelte): adds the RestoreBanner
    import right after the store's own import line, and
    `<RestoreBanner show={<store>.hadDraftAtLoad} onDiscard={startOver} />`
    right before the page's `<Form ...>` tag.

For keyed stores and standalone result stores, Apgar supplies the shared draft
reader and record replacement functions. Sync those sections even when a
page has a custom layout or no restore banner. Each app builds independently.
The reader distinguishes missing and unreadable data. The replacement starts
from fresh defaults and removes retired fields without breaking bindings.

The banner migration only applies to loadForId(id, seed) pages. Standalone
result stores restore synchronously in the constructor before autosave.
A skipped banner migration does not skip the shared helper check.

Usage:
    bin/svelte-autosave-restore-fix [--check] [--dry-run] [--all|<slug>...]

--check reports which forms would change, and exits non-zero if any
change is pending (CI drift detector). --dry-run shows per-form status
without writing. Default (no flags): apply. Idempotent.
```

<h2 id="svelte-date-time-picker-vendor"><code>bin/svelte-date-time-picker-vendor</code></h2>

```text
bin/svelte-date-time-picker-vendor -- one-shot (superseded): vendor
DateTimePicker.svelte, the fifth Lily Svelte helper, into every form's
front-end-with-svelte/src/lib/components/ui/, matching how the other four
helpers (ThemePicker, LocalePicker, TextSizePicker, SharePicker) used to be
vendored there.

Superseded 2026-09 by bin/svelte-lily-picker-defaults (per spec/
lily-design-system-svelte-with-picker-bar/), which deleted the vendored
copy fleet-wide: it was unused by every one of the 356 forms (vendored but
never wired into any route/layout/step), an unneeded vendored component
per that spec's own "retire" directive. Do not re-run this tool to
re-vendor it -- if a form later wants DateTimePicker, add
`@lilydesignsystem/svelte-date-time-picker` as a real pnpm dependency
instead, matching every other Lily Svelte helper's current consumption
model (forms/lily-svelte-helpers-version.md).

Deliberately vendor-only: this does NOT wire DateTimePicker into any
+layout.svelte, route, or step component, and does NOT touch any existing
DateInput.svelte usage. date-time-picker's own spec explicitly documents
that a hand-rolled calendar dialog has weaker assistive-technology support
than the native <input type="date"> that DateInput.svelte already wraps
("the right default for many services") -- swapping every form's date
fields for the dialog is a real accessibility tradeoff, not a pure
upgrade, and is a separate, unstarted decision. This tool only makes the
component available for a form to opt into later, exactly as the Svelte
canonical's own docs frame it as a form-value control, not a page-header
control -- there is nothing to place it into by default.

Usage:
  bin/svelte-date-time-picker-vendor --check   # CI drift check (no writes)
  bin/svelte-date-time-picker-vendor --apply   # write changes

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="svelte-demo-in-memory"><code>bin/svelte-demo-in-memory</code></h2>

```text
bin/svelte-demo-in-memory — keep public demo Svelte drafts in memory only.

Per Phase 15 P1-05 (`docs/privacy-and-access.md`), when a Svelte front-end is
built for the public static site (`VITE_FORM_EXAMPLES_SITE=1`), assessment
drafts must stay in memory and never be written to persistent browser storage
(`localStorage`). In standalone/local builds (`VITE_FORM_EXAMPLES_SITE !== '1'`),
localStorage persistence continues to work as before.

For every Svelte store (`src/lib/stores/*.svelte.ts` and `src/lib/state.svelte.ts`)
that uses `localStorage`:
  - routes `localStorage.setItem(k, v)` through `writeDraft(k, v)`
  - routes `localStorage.removeItem(k)` through `clearDraft(k)`
  - for the 7 stores without `readDraft`, routes `localStorage.getItem(k)`
    through `readDemoStorage(k)`
  - appends the Prettier-formatted `writeDraft`/`clearDraft` helper block.

Usage:
  bin/svelte-demo-in-memory [--check] [--all|<slug>...]
  bin/svelte-demo-in-memory --help
```

<h2 id="svelte-form-progress"><code>bin/svelte-form-progress</code></h2>

```text
bin/svelte-form-progress — show how much of each Svelte form is answered.

bin/svelte-form-progress [--check] --all|<slug>...

The single-page Svelte forms hard-coded a full progress bar
(`value={TOTAL_STEPS} max={TOTAL_STEPS}`) and marked every section "finished",
so a blank form looked complete. This replaces that block with
`FormProgress` (from etc/svelte-form-progress/), which counts the questions on
the page, and marks each step component with `data-step` so that each section
has its own state. Forms that walk through one step at a time already show
where they are, and are left alone.

It also names every radio button that has none, after what it is bound to.
Without a name the browser sees no group: the arrow keys do not move between the
answers, and the questions cannot be counted.

--check lists every page or component that is out of date and exits 1.
```

<h2 id="svelte-helpers-chooser-rename"><code>bin/svelte-helpers-chooser-rename</code></h2>

```text
bin/svelte-helpers-chooser-rename -- rename the four Lily Svelte helper
controls from their old *-select / share-button names to their new
*-chooser names, matching the upstream rename
(lily-design-system-svelte-helpers commit "Rename the helpers from
*-select / *-button to *-chooser").

  ThemeSelect.svelte     -> ThemeChooser.svelte     (.theme-chooser*, no more lily- prefix)
  LocaleSelect.svelte    -> LocaleChooser.svelte    (.locale-chooser*, no more lily- prefix)
  TextSizeSelect.svelte  -> TextSizeChooser.svelte  (.text-size-chooser*)
  ShareButton.svelte     -> ShareChooser.svelte     (.share-chooser*; share-button-trigger
                                                      -> share-chooser-button, dropping the
                                                      old share-button naming exception)

Reads the fresh component source directly from the pinned upstream checkout
(~/git/lilydesignsystem/lily-design-system/lily-design-system-svelte-helpers/)
at --apply time, the same way bin/lily-svelte-sync does for the unrelated
svelte-headless family, converting its 4-space indent to this repo's tab
convention.

What changes per form (front-end-with-svelte/):
  - src/lib/components/ui/{Old}.svelte  -> deleted
  - src/lib/components/ui/{New}Chooser.svelte -> new (fresh vendored copy)
  - src/app.css -> renames the old class family to the new one (regex,
    in place -- keeps whatever else is around it)
  - src/routes/<slug>/+layout.svelte -> renames the import + component tag
    (props are unchanged -- none of them said "select" literally)

Usage:
  bin/svelte-helpers-chooser-rename --check   # CI drift check (no writes)
  bin/svelte-helpers-chooser-rename --apply   # write changes

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="svelte-helpers-picker-rename"><code>bin/svelte-helpers-picker-rename</code></h2>

```text
bin/svelte-helpers-picker-rename -- one-shot (superseded): rename the four
Lily Svelte helper controls from their current *-chooser names to their new
*-picker names, matching the upstream rename (lily-design-system-svelte-helpers
commit "Rename *-chooser to *-picker to harmonize with Adobe").

Superseded by bin/svelte-lily-pnpm-migrate (2026-09), which replaced every
form's vendored copy of these four components with a real pnpm dependency
on the published lily-design-system-svelte-{theme,locale,text-size,share}-picker
packages (usually consolidated behind lily-design-system-svelte-picker-bar);
see forms/lily-svelte-helpers-version.md. There is no vendored
src/lib/components/ui/{Theme,Locale,TextSize,Share}Picker.svelte left to
rename in almost any form, so this tool's --check now finds nothing to do
fleet-wide (harmless) -- do not use it as a drift detector going forward,
and do not resurrect the vendoring pattern it was written for.

  ThemeChooser.svelte    -> ThemePicker.svelte    (.theme-chooser*    -> .theme-picker*)
  LocaleChooser.svelte   -> LocalePicker.svelte   (.locale-chooser*   -> .locale-picker*)
  TextSizeChooser.svelte -> TextSizePicker.svelte (.text-size-chooser* -> .text-size-picker*)
  ShareChooser.svelte    -> SharePicker.svelte    (.share-chooser*    -> .share-picker*)

Reads the fresh component source directly from the pinned upstream checkout
(~/git/lilydesignsystem/lily-design-system/lily-design-system-svelte-helpers/)
at --apply time, the same way bin/lily-svelte-sync does for the unrelated
svelte-headless family, converting its 4-space indent to this repo's tab
convention.

What changes per form (front-end-with-svelte/):
  - src/lib/components/ui/{Old}.svelte  -> deleted
  - src/lib/components/ui/{New}.svelte  -> new (fresh vendored copy)
  - src/app.css -> renames the old class family to the new one (regex,
    in place -- keeps whatever else is around it)
  - src/routes/<slug>/+layout.svelte -> renames the import + component tag
    (props are unchanged -- none of them said "chooser" literally)

Usage:
  bin/svelte-helpers-picker-rename --check   # CI drift check (no writes)
  bin/svelte-helpers-picker-rename --apply   # write changes

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="svelte-kit-3-theme-url-fixpy"><code>bin/svelte-kit-3-theme-url-fix.py</code></h2>

```text
bin/svelte-kit-3-theme-url-fix.py — one-shot fix for a bug the `sv migrate
sveltekit-3` codemod introduced fleet-wide in every `front-end-with-svelte`
root `+layout.svelte`.

Before the SvelteKit 3 migration (2026-08-15, "Update Svelte" commit), every
form's `+layout.svelte` built the Lily theme-catalogue URL by hand:

    import { base } from "$app/paths";
    ...
    themesUrl={`${base}/themes/`}

`sv migrate sveltekit-3` mechanically rewrote every occurrence to:

    import { resolve } from "$app/paths";
    ...
    themesUrl={resolve(`themes/`)}

which is wrong on two counts: (1) `resolve()` in SvelteKit 3 only accepts a
known route ID or pathname, not an arbitrary static-asset directory prefix,
and (2) even the asset-flavoured `asset()` function only accepts one of the
finite literal `static/themes/*.css` filenames it can see at build time, not
a directory prefix a component concatenates a runtime-selected theme slug
onto. Both fail `svelte-check` with a "not assignable" error on every single
form. `base`/`assets` are also no longer part of `$app/paths`'s public type
surface at the pinned `@sveltejs/kit: "next"` version, so reverting to the
pre-migration `${base}/themes/` form doesn't type-check either.

None of the 353 affected forms configures `kit.paths.base` (confirmed
fleet-wide before writing this tool), so `base` is always `''` and the
pre-migration expression always evaluated to the literal string
`/themes/` at runtime anyway. The fix hardcodes that literal, which
type-checks cleanly and is behaviourally identical to the pre-migration code:

    themesUrl="/themes/"

and drops the now-unused `import { resolve } from "$app/paths";` line (every
affected file uses `resolve(` exactly once, for this expression, confirmed
before writing this tool).

It also deletes each form's `front-end-with-svelte/MIGRATION_TASKS.md` —
the `sv migrate` codemod's own per-form task list — once confirmed resolved
(see the reference fix on `forms/blood-test-result/front-end-with-svelte`).

Usage:
  bin/svelte-kit-3-theme-url-fix.py --check          # CI drift detector
  bin/svelte-kit-3-theme-url-fix.py --apply          # rewrite in place
```

<h2 id="svelte-lily-components"><code>bin/svelte-lily-components</code></h2>

```text
bin/svelte-lily-components — import Lily's own components in place of local copies.

bin/svelte-lily-components [--check] --all|<slug>...

Each front-end-with-svelte/ kept copies of Lily components in src/lib/components/ui/.
@lilydesignsystem/svelte-headless exports the same ones, so for Alert, Fieldset, Form,
Select, StepList and StepListItem this imports Lily's
('@lilydesignsystem/svelte-headless/Fieldset') and deletes the copy. A copy with props of
its own, such as a Select given options, stays. NumberInput stays too: Lily's type does not
take null, which is an unanswered number here.

Three things the copies did are kept where the component is used:

  Form          novalidate, so the form's own messages show, not the browser's
  StepListItem  aria-current="step" on the current step; Lily's sets data-current only
  Fieldset      src/app.css styles .fieldset > legend, as Lily's legend has no class

A <fieldset class="fieldset"> written by hand with a plain legend becomes Lily's Fieldset.
Every Lily TextAreaInput also gets autoResize, so a long note is not hidden in a small box.
The classes radio-input and checkbox-input go on the <input>, never on the <label> around it:
the theme makes whatever has them the size of a tick box, so the label's words spill out.

--check lists each copy that Lily's component could replace, each hand-written fieldset,
each TextAreaInput without autoResize and each label with an input's class, and exits 1 if
there are any.
```

<h2 id="svelte-lily-data-grid"><code>bin/svelte-lily-data-grid</code></h2>

```text
bin/svelte-lily-data-grid — keep every Svelte dashboard current on Lily's DataGrid.

Every form's Svelte dashboard (`src/routes/<slug>/<plural>/+page.svelte`) draws
its table with `@lilydesignsystem/svelte-data-grid`. This tool checks, and
repairs:

  markup          <DataGrid messages=...>, not the labels= prop 0.12 removed
  src/app.css     hide the grid's live region (.data-grid-status), and let its cells
                  wrap only between words (the Lily themes' overflow-wrap: anywhere on
                  th/td breaks headers mid-word in an auto-sized table)
  package.json    @lilydesignsystem/svelte-data-grid, 0.12 or later
  pnpm-lock.yaml  `pnpm install --lockfile-only`; unless --no-lock

Idempotent.

Usage:
  bin/svelte-lily-data-grid [--no-lock] --all|<slug>...
  bin/svelte-lily-data-grid --check --all|<slug>...   # CI drift check
```

<h2 id="svelte-lily-headless-0-11"><code>bin/svelte-lily-headless-0-11</code></h2>

```text
bin/svelte-lily-headless-0-11 — move each Svelte front-end to Lily svelte-headless 0.11.

What it changes in a `front-end-with-svelte/`:

  package.json         @lilydesignsystem/svelte-headless ^0.10.0 -> ^0.11.0
  pnpm-workspace.yaml  minimumReleaseAgeExclude gains svelte-headless@0.11.0 (under the
                       release-age cooldown when adopted, like 0.10.0 before it)
  pnpm-lock.yaml       `pnpm install --lockfile-only`, so only the lock moves and no
                       node_modules is created; unless --no-lock

svelte-headless 0.11.0 is breaking in one way only: its 164 national personal
identifier components (an -input and a -view for each of 82 identifier types)
move to @lilydesignsystem/svelte-headless-identifiers. No front-end imports any
of them (checked against every component name in that package, in PascalCase
and kebab-case), so the version is the whole change. Supersedes the headless
half of bin/svelte-lily-picker-bar-0-7, whose picker-bar 0.7 stays current.

A front-end already moved is skipped, so the tool can be rerun. A front-end whose
package.json lacks the expected line stops the run before anything is written.

Usage:
  bin/svelte-lily-headless-0-11 [--no-lock] --all|<slug>...
  bin/svelte-lily-headless-0-11 --check --all|<slug>...   # CI drift check
```

<h2 id="svelte-lily-headless-0-19"><code>bin/svelte-lily-headless-0-19</code></h2>

```text
bin/svelte-lily-headless-0-19 — move each Svelte front-end onto Lily svelte-headless 0.19's Field.

svelte-headless 0.19 closes the gap that kept a local `src/lib/components/ui/Field.svelte`
in every form: its Field has class hooks of its own (`field-label`, `field-description`,
`field-error`), which the Lily themes style as they style `.label`, `.hint` and
`.error-message`. It also links the control to its description and error, and the error is
no longer `role="alert"`, so several failing fields do not each interrupt a screen reader
(the error summary announces on submit). What it changes in a `front-end-with-svelte/`:

  src/**/*.svelte   `import Field from '#lib/components/ui/Field.svelte'` (or `'./Field.svelte'`)
                    becomes `import Field from '@lilydesignsystem/svelte-headless/Field'`, the
                    per-component subpath export added in 0.19
  src/**/*.svelte   a Field with a static `description` and an `inputId` gives its control
                    `aria-describedby="<inputId>-desc"`, the id Lily's Field puts on the
                    description, so a screen reader reads the hint with the control
  src/app.css       `.label`, `.label[data-required]::after`, `.hint` and `.error-message`
                    also select `.field-label`, `.field[data-required] > .field-label::after`,
                    `.field-description` and `.field-error`, so a field looks as it did
                    (the required asterisk included)
  src/lib/components/ui/Field.svelte
                    deleted

The version itself moved with `pnpm update --latest`. A front-end already moved is a
no-op, so the tool can be rerun.

Usage:
  bin/svelte-lily-headless-0-19 --all|<slug>...
  bin/svelte-lily-headless-0-19 --check --all|<slug>...   # CI drift check
```

<h2 id="svelte-lily-picker-bar-0-12"><code>bin/svelte-lily-picker-bar-0-12</code></h2>

```text
bin/svelte-lily-picker-bar-0-12 — let Lily picker-bar 0.12 name the themes it adds.

Each Svelte front-end (and the public site, `formexamples.github.io/`) builds its theme
list from picker-bar's `DEFAULT_THEMES` (67 themes in 0.12: the WCAG 2.2 AAA "Light
High-Contrast" and "Dark High-Contrast", and "NHS Wales DHCW Light" and "Dark"). It used
to pass PickerBar a label for every theme, title-cased from the slug, and PickerBar lets a
passed label replace Lily's own `DEFAULT_THEME_LABELS` ("IBM Carbon" showed as "Ibm
Carbon", and the DHCW theme as "United Kingdom National Health Service Wales Dhcw Design
System"). What it changes:

  src/lib/config/themes.ts   exports `THEME_LABELS`: only the names this repo sets itself
                             (the "UK · …" and "US · …" public-sector themes), with the two
                             NHS Wales DHCW themes added in that style; the header comment
                             says how the list is sorted and labelled now
  the layout (forms) or Header.svelte (the site)
                             passes `THEME_LABELS` as `themeLabels`, so PickerBar names
                             every other theme from Lily

The theme stylesheets themselves come from bin/svelte-theme-css-sync. A front-end already
moved is a no-op, so the tool can be rerun.

Usage:
  bin/svelte-lily-picker-bar-0-12 --all|<slug>...
  bin/svelte-lily-picker-bar-0-12 --check --all|<slug>...   # CI drift check
```

<h2 id="svelte-lily-picker-bar-0-13"><code>bin/svelte-lily-picker-bar-0-13</code></h2>

```text
bin/svelte-lily-picker-bar-0-13 — pass PickerBar its names as messages.

bin/svelte-lily-picker-bar-0-13 [--check] --all|<slug>...

@lilydesignsystem/svelte-picker-bar 0.13 renames the labels prop to messages, with no
alias, and works with svelte-theme-picker 0.7. In each front-end-with-svelte/ this
renames the prop and asks for theme-picker ^0.7.0 in package.json and in the override in
pnpm-workspace.yaml, which pnpm update leaves alone. Update the other packages and
pnpm-lock.yaml with pnpm.

--check lists the forms that still pass labels, or ask for an older picker-bar or
theme-picker, and exits 1 if there are any. A later version passes.
```

<h2 id="svelte-lily-picker-bar-0-6"><code>bin/svelte-lily-picker-bar-0-6</code></h2>

```text
bin/svelte-lily-picker-bar-0-6 — move each Svelte front-end to Lily picker-bar 0.6 and headless 0.9.

What it changes in a `front-end-with-svelte/`:

  package.json      @lilydesignsystem/svelte-picker-bar ^0.5.3 -> ^0.6.0
                    @lilydesignsystem/svelte-headless   ^0.8.0 -> ^0.9.0
  pnpm-lock.yaml    `pnpm install --lockfile-only`, so only the lock moves and no
                    node_modules is created; unless --no-lock

The theme picker itself (@lilydesignsystem/svelte-theme-picker 0.3.2) is already the
latest release; picker-bar 0.6.0 still depends on it, so it does not move. No source
change was needed (apgar-score: lint, format:check, svelte-check and build clean).

A front-end already moved is skipped, so the tool can be rerun. A front-end whose
package.json lacks the expected lines stops the run before anything is written.

Usage:
  bin/svelte-lily-picker-bar-0-6 [--no-lock] --all|<slug>...
  bin/svelte-lily-picker-bar-0-6 --check --all|<slug>...   # CI drift check
```

<h2 id="svelte-lily-picker-bar-0-7"><code>bin/svelte-lily-picker-bar-0-7</code></h2>

```text
bin/svelte-lily-picker-bar-0-7 — move each Svelte front-end to Lily picker-bar 0.7 and headless 0.10.

What it changes in a `front-end-with-svelte/`:

  package.json         @lilydesignsystem/svelte-picker-bar ^0.6.0 -> ^0.7.0
                       @lilydesignsystem/svelte-headless   ^0.9.0 -> ^0.10.0
  pnpm-workspace.yaml  minimumReleaseAgeExclude gains picker-bar@0.7.0 and headless@0.10.0
                       (both under the 3-day release-age cooldown when adopted)
  pnpm-lock.yaml       `pnpm install --lockfile-only`, so only the lock moves and no
                       node_modules is created; unless --no-lock

picker-bar 0.7 depends on svelte-theme-picker ^0.4.0 itself; the workspace override on
theme-picker stays, harmless.

A front-end already moved is skipped, so the tool can be rerun. A front-end whose
package.json lacks the expected lines stops the run before anything is written.

Usage:
  bin/svelte-lily-picker-bar-0-7 [--no-lock] --all|<slug>...
  bin/svelte-lily-picker-bar-0-7 --check --all|<slug>...   # CI drift check
```

<h2 id="svelte-lily-picker-defaults"><code>bin/svelte-lily-picker-defaults</code></h2>

```text
bin/svelte-lily-picker-defaults -- apply spec/lily-design-system-svelte-with-picker-bar/
fleet-wide: every form's theme and text-size catalogues become the real
Lily defaults, sourced from the actual npm packages instead of a
hand-maintained local list, and the one universally-unused vendored Lily
Svelte component is retired.

Three changes per form (front-end-with-svelte/):

  1. `src/lib/config/themes.ts` — `THEME_OPTIONS` is now derived from
     `DEFAULT_THEMES` (imported from `@lilydesignsystem/svelte-picker-bar`)
     instead of a hand-maintained `THEME_VALUES` array. This is a real
     fix, not just a refactor: every form's list had the UK/US themes
     sorted alphabetically among the rest (after "synthwave", before
     "valentine"); the spec wants them moved to the very end, after every
     non-national theme -- which is exactly `DEFAULT_THEMES`'s own order.
     `LABEL_OVERRIDES`/`titleCase`/`DEFAULT_THEME`/`THEME_STORAGE_KEY` are
     unchanged.
  2. `src/lib/config/text-sizes.ts` — `TEXT_SIZE_OPTIONS` is now derived
     from `DEFAULT_SIZES` (imported from
     `@lilydesignsystem/svelte-text-size-picker`, labelled via that
     package's own `sizeName()`) instead of a hand-maintained, non-default
     four-value catalogue (`small`/`medium`/`large`/`x-large`). The real
     Lily default is seven steps: `largest`/`larger`/`large`/`normal`/
     `small`/`smaller`/`smallest`. `DEFAULT_TEXT_SIZE` becomes `"normal"`
     (was `"medium"`, which doesn't exist in the new scale) and
     `TEXT_SIZE_STORAGE_KEY` is unchanged. `src/app.css`'s
     `:root[data-text-size="…"]` block is rewritten for the new seven
     values (verified byte-for-byte content-uniform fleet-wide before
     writing this tool, so the whole file can be regenerated per form
     rather than patched around varying formatting).
  3. `src/lib/components/ui/DateTimePicker.svelte` is deleted -- verified
     unused by every one of the 356 forms (vendored but never wired into
     any route/layout/step, a deliberate accessibility decision recorded
     in forms/lily-svelte-helpers-version.md, not a mistake -- but still
     an unneeded vendored component per the spec's own "retire" directive).

Usage:
  bin/svelte-lily-picker-defaults --check   # CI drift check (no writes)
  bin/svelte-lily-picker-defaults --apply   # write changes
  bin/svelte-lily-picker-defaults --apply --all
  bin/svelte-lily-picker-defaults --apply <slug>...

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="svelte-lily-pnpm-migrate"><code>bin/svelte-lily-pnpm-migrate</code></h2>

```text
bin/svelte-lily-pnpm-migrate -- migrate every form's `front-end-with-svelte/`
off the vendored Lily Svelte component copies and onto the real, published
pnpm packages, under the `@lilydesignsystem` npm scope (renamed there
2026-09; see bin/svelte-lily-scope-rename for the from-unscoped rename this
tool's own constants already assume for a fresh migration):

  @lilydesignsystem/svelte-headless      (the full headless catalogue)
  @lilydesignsystem/svelte-theme-picker
  @lilydesignsystem/svelte-locale-picker
  @lilydesignsystem/svelte-text-size-picker
  @lilydesignsystem/svelte-share-picker
  @lilydesignsystem/svelte-picker-bar    (bundles the four pickers above)

This reverses the "consumed as a specification, no runtime dependency"
model recorded in `forms/lily-svelte-version.md` /
`forms/lily-svelte-helpers-version.md`: those packages are now real npm
dependencies, and the local `src/lib/components/ui/` mirrors of components
they cover are deleted rather than hand-maintained.

What changes per form (front-end-with-svelte/):

  1. `package.json` gets the six packages added to `dependencies`.
  2. Every local `src/lib/components/ui/<Name>.svelte` that mirrors a
     headless-catalogue component 1:1 (verified by a comment/whitespace-
     insensitive diff against the real published package, not just a name
     match) is deleted; every file that imported it is rewritten to import
     the named export from `@lilydesignsystem/svelte-headless` instead
     (multiple such imports in one file are consolidated into a single
     import statement).
  3. The four picker components (`ThemePicker`/`LocalePicker`/
     `TextSizePicker`/`SharePicker`) are deleted from `components/ui/`
     (along with the vendored `locales.ts` data file); every root
     `+layout.svelte` that wires them individually is rewritten to import
     them from their own packages. Where the wiring exactly matches the
     fleet's standard four-picker header block, that block is further
     consolidated into a single `<PickerBar>` from
     `@lilydesignsystem/svelte-picker-bar`, and a new
     `src/lib/config/share-targets.ts` is vendored with six destinations:
     copy link, email, LinkedIn, Reddit, Bluesky, Mastodon (mastodonshare.com).
     A form whose header wiring doesn't match the standard block (i.e. it
     drives the pickers through custom logic, e.g.
     medical-language-speaking-assessment-for-cymraeg's own i18n store)
     keeps its four separate `<ThemePicker>`/etc. tags — now importing from
     the real packages — and is reported as a manual-follow-up SKIP for the
     PickerBar consolidation step only.

`DateTimePicker.svelte` (vendored, unwired, a deliberate accessibility
decision -- see lily-svelte-helpers-version.md) and every non-catalogue
local component (StepNName.svelte, FormField.svelte, domain entities like
MedicationEntry.svelte, etc.) are untouched.

Diff-check reference: the published svelte-headless package, which `npm pack`
downloads to a temporary directory on each run. Pass --ref-dir to use an
extraction you already have (each package under `<name>-<version>/package/`).

Usage:
  bin/svelte-lily-pnpm-migrate <slug>...        # named forms
  bin/svelte-lily-pnpm-migrate --all            # every form's Svelte front-end
  bin/svelte-lily-pnpm-migrate --dry-run --all  # show what would change
  bin/svelte-lily-pnpm-migrate --check --all    # CI drift check (non-zero on drift)

Idempotent: once a form is migrated, the local ui/ files it deleted no
longer exist, so re-running finds nothing left to migrate for it.
```

<h2 id="svelte-lily-record-editor"><code>bin/svelte-lily-record-editor</code></h2>

```text
bin/svelte-lily-record-editor — edit lists of records with Lily's record editor.

bin/svelte-lily-record-editor [--check] --all|<slug>...

A list of small records, such as allergies or medicines, was a row of narrow inputs named
only by their placeholders. In each front-end-with-svelte/ that has such a list in
src/lib/components/ui/, this:

  - copies etc/svelte-record-list/RecordList.svelte, which lists the records and adds or
    changes one in a dialog, with @lilydesignsystem/svelte-record-editor
  - rewrites the list component to a table of fields given to RecordList, keeping its
    name and its bound prop, so the step that uses it does not change
  - adds the package to package.json; run pnpm install after it for pnpm-lock.yaml

A list of plain text, or of lists, is left as it is. --check fails for a RecordList that
differs from the template, a missing package, or a list component still to convert.
```

<h2 id="svelte-lily-scope-rename"><code>bin/svelte-lily-scope-rename</code></h2>

```text
bin/svelte-lily-scope-rename -- one-shot: rename the six Lily Svelte
pnpm dependencies from their original unscoped npm names to their new
`@lilydesignsystem` scoped names, matching upstream's package move.

  lily-design-system-svelte-headless          -> @lilydesignsystem/svelte-headless
  lily-design-system-svelte-theme-picker      -> @lilydesignsystem/svelte-theme-picker
  lily-design-system-svelte-locale-picker     -> @lilydesignsystem/svelte-locale-picker
  lily-design-system-svelte-text-size-picker  -> @lilydesignsystem/svelte-text-size-picker
  lily-design-system-svelte-share-picker      -> @lilydesignsystem/svelte-share-picker
  lily-design-system-svelte-picker-bar        -> @lilydesignsystem/svelte-picker-bar

Verified against the published packages before writing this tool: the
scoped 0.1.0 releases are byte-identical to the unscoped versions
bin/svelte-lily-pnpm-migrate depended on (headless's Button.svelte, e.g.,
diffs empty; PickerBar.svelte's only change is its own internal imports
of the four picker packages, now scoped) -- a pure package-name rename,
not a behavioural change. All six reset to 0.1.0 under the new scope, so
every form's `package.json` also gets the version range bumped to
`^0.1.0` (down from headless's prior `^0.3.1` and the pickers' `^0.1.1`).

This is a plain string substitution -- unlike bin/svelte-lily-pnpm-migrate,
there is no component-content diffing to do here, because the rename
touches only the module-specifier string in `package.json` and import
statements, never component source. Runs across every place that string
can appear:
  - package.json `dependencies` keys
  - `import ... from "<old-name>"` / `from '<old-name>'` in any .svelte/.ts
    file (named or default import, single or double quotes) -- covers the
    consolidated `<PickerBar>` forms, the one form that kept four separate
    pickers (medical-language-speaking-assessment-for-cymraeg), and every
    step file with a headless named import
  - the vendored `src/lib/config/share-targets.ts`'s `ShareTarget` type import

Usage:
  bin/svelte-lily-scope-rename --check   # CI drift check (no writes)
  bin/svelte-lily-scope-rename --apply   # write changes
  bin/svelte-lily-scope-rename --apply --all
  bin/svelte-lily-scope-rename --apply <slug>...

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="svelte-lily-theme-picker-0-4"><code>bin/svelte-lily-theme-picker-0-4</code></h2>

```text
bin/svelte-lily-theme-picker-0-4 — move each Svelte front-end to Lily theme-picker 0.4.

What it changes in a `front-end-with-svelte/`:

  package.json         @lilydesignsystem/svelte-theme-picker ^0.3.2 -> ^0.4.0
  pnpm-workspace.yaml  an `overrides` entry for svelte-theme-picker ^0.4.0 (picker-bar
                       0.6 still depends on ^0.3.0, so without it a second copy
                       installs), and a `minimumReleaseAgeExclude` entry for
                       svelte-theme-picker@0.4.0 (published the day it was adopted)
  pnpm-lock.yaml       `pnpm install --lockfile-only`; unless --no-lock
  src/routes/<kebab>/+layout.svelte
                       themeProps: `detectFromSystem: true` and `defaultValue` become
                       `systemLabel: 'Follow this device'`, and `cookieName: ''`

0.4.0 adds a first option, "Follow this device", that follows `prefers-color-scheme`
live and is where a visitor with no saved choice starts; that is spec.md §5 ("Light
and dark follow the browser"), built in. A `defaultValue` would override that start, so
it goes. 0.4.0 also keeps the choice in a first-party cookie by default, which this repo's
privacy notices do not disclose; `cookieName: ''` turns it off, so only localStorage
keeps the choice, as before.

A front-end already moved is skipped, so the tool can be rerun.

Usage:
  bin/svelte-lily-theme-picker-0-4 [--no-lock] --all|<slug>...
  bin/svelte-lily-theme-picker-0-4 --check --all|<slug>...   # CI drift check
```

<h2 id="svelte-lint-format-refactor"><code>bin/svelte-lint-format-refactor</code></h2>

```text
bin/svelte-lint-format-refactor — add and enforce ESLint + Prettier in every
form's `front-end-with-svelte/`.

Each Svelte front-end is its own standalone pnpm project, so each carries its
own lint/format config. The three config files are copied verbatim from
`etc/svelte-lint-format/` (`eslint.config.js`, `.prettierrc`, `.prettierignore`),
and `package.json` gets the matching dev dependencies and four scripts:
`lint`, `lint:fix`, `format`, `format:check`. CI then runs
`pnpm run lint && pnpm run format:check` per front-end alongside `check`,
`build` and `vitest`, which is what enforces it.

Deliberate choices, proven on the `agile-checklist` pilot:

  * `svelte/no-navigation-without-resolve` is off: links are root-absolute
    (`/<slug>/…`) and no front-end sets `kit.paths.base`, so `resolve()` would
    churn every link without changing any URL.
  * `static/themes/` is in `.prettierignore`: those vendored theme catalogues
    must stay byte-identical fleet-wide (`bin/test-vendored-uniformity`), and
    Prettier would reformat them.
  * `pnpm-lock.yaml` and `*.md` are not formatted.

Three steps, so the tooling and the one-time reformat land as separate commits:

  --setup   write the config files, patch package.json, `pnpm install`
  --format  `prettier --write` + `eslint --fix`; prints any ESLint errors left
            for hand-fixing (exit non-zero if any project still has some)
  --check   static CI drift detector: config files byte-equal to the templates,
            scripts and dev dependencies present (no install, no network)

Usage:
  bin/svelte-lint-format-refactor --setup  <slug>... | --all
  bin/svelte-lint-format-refactor --format <slug>... | --all
  bin/svelte-lint-format-refactor --check  [<slug>... | --all]
  bin/svelte-lint-format-refactor --dry-run --setup --all
```

<h2 id="svelte-locale-select-refactor"><code>bin/svelte-locale-select-refactor</code></h2>

```text
bin/svelte-locale-select-refactor — add a hand-authored LocaleSelect
control (Lily headless mirror, before ThemeSelect) to every form's
`front-end-with-svelte/` root layout.

Lily is consumed as a contract, not a runtime dependency (see
forms/AGENTS-front-end-svelte.md §2), so this mirrors the ThemeSelect
convention exactly: a local LocaleSelect.svelte/LocaleSelectOption.svelte
pair reusing the `theme-select`/`theme-select-option` Lily classes, plus a
`src/lib/config/locales.ts` with a fixed four-locale catalogue (en-GB,
en-US, cy-GB, de-DE). Presentation-only: it sets `<html lang>` and
persists the choice, matching the front-end-with-svelte theme mirror
effect. No message catalogue is wired up — see docs/i18n.md for the
deferred full-i18n rollout.

Usage:
  bin/svelte-locale-select-refactor --check   # CI drift check (no writes)
  bin/svelte-locale-select-refactor --apply   # write changes

Skips forms whose root layout has no ThemeSelect anchor yet (the
`*-test-result` family predates the Lily theming rollout) and forms that
already have a LocaleSelect (the medical-language-speaking-assessment-
for-cymraeg i18n pilot, which ships its own translated LocaleSelect).

Idempotent: re-running on an already-refactored form makes no further
changes.
```

<h2 id="svelte-pnpm-workspace-fix"><code>bin/svelte-pnpm-workspace-fix</code></h2>

```text
bin/svelte-pnpm-workspace-fix — fix every form's
`front-end-with-svelte/pnpm-workspace.yaml`.

Two bugs, found diagnosing CI's Svelte matrix (which had never gone green):

  1. Every one of the 355 files was missing a `packages:` key. pnpm 9 (what
     `pnpm/action-setup` pins in CI) rejects a `pnpm-workspace.yaml` with no
     `packages:` field outright — `ERROR packages field missing or empty` —
     and refuses to install anything. The local pnpm 11 on the maintainer's
     machine tolerates the omission, which is why this went unnoticed:
     reproduced fleet-wide with a real pnpm 9 binary before writing this
     tool. Every front-end is a single, standalone package (never an actual
     multi-package pnpm workspace), so `packages: ['.']`  is the correct,
     minimal fix — not a null workaround.
  2. `allowBuilds.esbuild` — approval for esbuild's postinstall binary
     fetch — is `true` in 321/355 files but a stray unfilled template
     string (`"set this to true or false"`) in 32 and `false` in 1.
     Confirmed this does NOT itself break `pnpm install` (only the missing
     `packages:` key does), but it is dead-wrong data left over from
     whatever produced it originally. Normalized to `true`, matching the
     fleet majority and the sensible default (esbuild's script only fetches
     its own platform binary; nothing to gate).

This is an ongoing convention, not a one-shot migration: a newly scaffolded
form's `pnpm-workspace.yaml` needs the same fix, so `--check` is the CI
drift detector.

Usage:
  bin/svelte-pnpm-workspace-fix <slug>...        # named forms
  bin/svelte-pnpm-workspace-fix --all            # every form's Svelte front-end
  bin/svelte-pnpm-workspace-fix --dry-run --all  # show what would change
  bin/svelte-pnpm-workspace-fix --check --all    # CI drift check (non-zero on drift)
```

<h2 id="svelte-semantic-text-contrast"><code>bin/svelte-semantic-text-contrast</code></h2>

```text
bin/svelte-semantic-text-contrast — write errors and successes in colours that can be read.

bin/svelte-semantic-text-contrast [--check] --all|<slug>...

Lily's --color-error, --color-success and --color-warning are fill colours: as text on the
page they have as little as 1.8:1 contrast, where WCAG AA asks for 4.5:1. In each
front-end-with-svelte/src/app.css, this uses the colours Lily's themes give for text,
--lily-error-text and --lily-success-text, for text, borders and the step list's badges, and
gives the badges a mark that shows in a dark theme. Hints are 75% of the reading colour, not
62%, which was too pale in 22 of the 74 themes, and so is text that Tailwind would make 60%
of the reading colour or less. Text in the .svelte files is never faded with an opacity
class, which made the small print on a report's coloured panels too pale. The Svelte
counterpart of bin/html-error-message-contrast-fix. --check is the CI drift detector.
```

<h2 id="svelte-share-button-refactor"><code>bin/svelte-share-button-refactor</code></h2>

```text
bin/svelte-share-button-refactor -- add a fourth header control,
ShareButton, to every form's Svelte front-end, alongside
LocaleSelect/ThemeSelect/TextSizeSelect.

Mirrors lily-design-system-svelte-helpers/lily-design-system-svelte-share-button:
a single-glyph icon button (U+21AA RIGHTWARDS ARROW WITH HOOK, "↪") that opens
the native OS share sheet where available, and otherwise a small list —
here, just "Copy link" to the clipboard.

Editorial choice for this monorepo: `targets` stays empty. This package
ships no social-network URLs on purpose (see its own docs: "which networks
belong in your product is an editorial and privacy decision"), and a
341-form medical/clinical monorepo covering everything from patient-data
wizards to public calculators has no single defensible answer, so
copy-link is the only destination offered everywhere.

What changes per form (front-end-with-svelte/):
  - src/lib/components/ui/ShareButton.svelte -> new (vendored contract
    copy of lily-design-system-svelte-share-button; no app-specific logic)
  - src/app.css -> appends the `.share-button` baseline CSS once
  - src/routes/<slug>/+layout.svelte -> imports ShareButton, renders
    <ShareButton .../> immediately after <TextSizeSelect .../> in the
    header controls row

Usage:
  bin/svelte-share-button-refactor --check   # CI drift check (no writes)
  bin/svelte-share-button-refactor --apply   # write changes

Only touches forms whose +layout.svelte ends its <TextSizeSelect> invocation
with the standard `storageKey={TEXT_SIZE_STORAGE_KEY}` / `/>` shape produced
by bin/svelte-text-size-select-refactor. Forms without it are skipped and
reported for hand migration.

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="svelte-site-static"><code>bin/svelte-site-static</code></h2>

```text
bin/svelte-site-static — let each form's Svelte front-end build for formexamples.github.io.

Per spec/monorepo-github-pages/ "Forms on the site", the public site serves every
form's own Svelte front-end at /<slug>/, built by
formexamples.github.io/scripts/build-forms.mjs with VITE_FORM_EXAMPLES_SITE=1. This
tool makes a `forms/<slug>/front-end-with-svelte/` ready for that. Without the
variable the front-end builds and runs as before.

  vite.config.ts         adapter() picks @sveltejs/adapter-static in site mode
                         (pages and assets in build/, fallback <slug>/200.html),
                         and siteKit adds appDir _app/<slug> and the prerender
                         entry /<slug>/
  src/routes/<slug>/+layout.ts
                         prerender = 'auto' and trailingSlash = 'always' in site
                         mode only
  src/app.html           the __spa script: the site's 404.html forwards a page that
                         is not prerendered (a record) to <slug>/200.html?__spa=<path>,
                         and this puts the path back before the router starts
  package.json           devDependency @sveltejs/adapter-static
  pnpm-lock.yaml         `pnpm install --lockfile-only`; unless --no-lock
  report PDF             a static host runs no server, so the report's
                         report/pdf/+server.ts becomes src/lib/report/pdf-client.ts,
                         which builds the PDF in the browser (pdfmake's browser
                         build) from the same lines and returns it as a Response;
                         the report page's fetch(..., { body: JSON.stringify(X) })
                         becomes renderPdf(X), and the rest of its download code is
                         unchanged

A front-end already done is left alone, so the tool can be rerun. Run Prettier on
the files it writes (the fleet's `pnpm run format`).

Usage:
  bin/svelte-site-static [--no-lock] --all|<slug>...
  bin/svelte-site-static --check --all|<slug>...   # CI drift check
```

<h2 id="svelte-test-result-theming-backport"><code>bin/svelte-test-result-theming-backport</code></h2>

```text
bin/svelte-test-result-theming-backport — backport the gold-standard
Lily theme system to the `*-test-result` family's `front-end-with-svelte/`,
which predates the theming rollout (plain hardcoded Tailwind tokens, no
`static/themes/`, no `ThemeSelect`).

One-shot, narrowly scoped migration for exactly the 37 forms whose root
layout still has the legacy `bg-gray-50` nav shell (verified byte-identical
across all 37 before writing this). For each form:

  1. Replaces app.css's `@theme` + first `:root` block (hardcoded hex
     tokens) with the gold-standard oklch Lily token set + alias block —
     the same mapping used everywhere else in the repo (see
     bin/html-theme-locale-select-refactor). The rest of app.css (component
     CSS) is untouched.
  2. Vendors `static/themes/*.css` from the pinned Lily checkout.
  3. Adds `ThemeSelect.svelte` / `ThemeSelectOption.svelte` (byte-identical
     to every other form) and `src/lib/config/themes.ts`.
  4. Re-skins the nav shell (`bg-gray-50` → `bg-base-200 text-base-content`,
     etc.) and adds the theme state/effect + swappable `<link>` + a
     `ThemeSelect` control — bringing the layout to the exact gold-standard
     shape so `bin/svelte-locale-select-refactor` picks it up afterwards.

Usage:
  bin/svelte-test-result-theming-backport --check   # CI drift check (no writes)
  bin/svelte-test-result-theming-backport --apply   # write changes
  bin/svelte-test-result-theming-backport --lily-dir PATH --apply

Idempotent: re-running on an already-migrated form makes no further changes.
Run `bin/svelte-locale-select-refactor --apply` afterwards to add LocaleSelect.
```

<h2 id="svelte-text-size-select-refactor"><code>bin/svelte-text-size-select-refactor</code></h2>

```text
bin/svelte-text-size-select-refactor -- add the Lily
lily-design-system-svelte-text-size-select headless control (a third
header switcher, alongside LocaleSelect/ThemeSelect) to every form's
Svelte front-end.

What changes per form (front-end-with-svelte/):
  - src/lib/components/ui/TextSizeSelect.svelte  -> new (vendored contract
    copy of lily-design-system-svelte-text-size-select; no app-specific
    logic, byte-identical across forms)
  - src/lib/config/text-sizes.ts -> new (TEXT_SIZE_OPTIONS, DEFAULT_TEXT_SIZE,
    TEXT_SIZE_STORAGE_KEY, storage key namespaced per form slug)
  - src/app.css -> appends the `:root[data-text-size="..."]` font-size
    mapping and `.text-size-select` baseline CSS once (headless: no default
    styling otherwise; no `lily-` prefix needed since the vendored theme
    catalogue in static/themes/*.css does not define this class, unlike
    theme-select/locale-select)
  - src/routes/<slug>/+layout.svelte -> imports TextSizeSelect + the new
    config, derives textSizeValues/textSizeLabels alongside the existing
    themeValues/localeValues, and renders <TextSizeSelect .../> immediately
    after <ThemeSelect .../> in the header controls row

Usage:
  bin/svelte-text-size-select-refactor --check   # CI drift check (no writes)
  bin/svelte-text-size-select-refactor --apply   # write changes

Only touches forms whose +layout.svelte ends its <ThemeSelect> invocation
with the standard `storageKey={THEME_STORAGE_KEY}` / `/>` shape produced by
the theme/locale-select rollout. Forms with a bespoke header (currently
medical-language-speaking-assessment-for-cymraeg, which drives LocaleSelect
from its own i18n store) are skipped and reported for hand migration.

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="svelte-theme-css-sync"><code>bin/svelte-theme-css-sync</code></h2>

```text
bin/svelte-theme-css-sync -- re-sync the 45 Lily reference theme
stylesheets vendored into every form's front-end-with-svelte/static/themes/,
and the public site's formexamples.github.io/static/themes/ (which the forms load there),
from the pinned Lily checkout (~/git/lilydesignsystem/lily-design-system/themes/).

front-end-with-svelte/static/themes/ was originally populated once by
bin/lily-svelte-theme-locale-select-refactor (a one-shot migration, now
superseded, that never had an ongoing re-sync path). This tool is the
recurring drift detector/fixer for that vendored copy on its own -- it does
not touch ThemeChooser.svelte/ThemePicker.svelte or any other part of that
one-shot migration.

Comparison is by file size only (matching bin/html-theme-locale-select-refactor's
copy_theme_css), which is enough to detect the kind of drift that matters
here: Lily adding/removing CSS rules (new helper glyph corrections, changed
tokens, etc.), not a same-length content edit.

Usage:
  bin/svelte-theme-css-sync --check   # CI drift check (no writes)
  bin/svelte-theme-css-sync --apply   # write changes

Idempotent: re-running after a full --apply makes no further changes.
```

<h2 id="svelte-typescript-7"><code>bin/svelte-typescript-7</code></h2>

```text
bin/svelte-typescript-7 — type-check each Svelte front-end with TypeScript 7.1.

What it changes in a `front-end-with-svelte/`, per spec/typescript-7/:

  package.json    devDependencies gain @typescript/native (npm:typescript@~7.1.2)
                  and @sveltejs/ts-content-mapper; `check` runs `svelte-check --tsgo`
  tsconfig.json   gains the "contentMappers" entry TypeScript 7 needs to read
                  .svelte files
  pnpm-lock.yaml  `pnpm install --lockfile-only`; unless --no-lock
  route modules   `+layout.ts` page options and `+server.ts` handlers gain their
                  types: TypeScript 7 does not add them implicitly

--check also fails on any other unannotated export of a route or hooks module;
annotate those by hand with the types from `./$types`.

`typescript` itself stays on 6: typescript-eslint needs its JavaScript API and
does not accept TypeScript 7.

A front-end already moved is skipped, so the tool can be rerun.

Usage:
  bin/svelte-typescript-7 [--no-lock] --all|<slug>...
  bin/svelte-typescript-7 --check --all|<slug>...   # CI drift check
```

<h2 id="svelte-vitest-app-env-alias-fix"><code>bin/svelte-vitest-app-env-alias-fix</code></h2>

```text
bin/svelte-vitest-app-env-alias-fix — fix the `$app/environment` vs
`$app/env` alias-key mismatch in hand-written `vitest.config.ts` files.

`@sveltejs/kit@3.0.0-next.23` (the fleet-standard pin) renamed the
`browser`/`dev`/`building`/`version` module from `$app/environment` to
`$app/env`, keeping `$app/environment` only as a deprecated runtime-only
compatibility shim (`export * from '../env/index.js'`, with a
dev-time `console.warn`) — it carries no ambient type declaration at all
in this prerelease, so `svelte-check` fails outright on any source file
that still imports it: "Cannot find module '$app/environment' or its
corresponding type declarations". Every form's actual source already
imports the correct, current `$app/env` (confirmed fleet-wide; `svelte-
check`, `vite build`, and `svelte-kit sync` all resolve it cleanly).

A handful of forms' reactive stores are also covered by plain Vitest
(not the full SvelteKit test integration, which has no virtual-module
runtime outside a real SvelteKit app), so their `vitest.config.ts` stubs
out the browser/dev/building/version exports via a `resolve.alias` entry
pointing at a local stub file. That alias key was written against the
pre-rename module path `'$app/environment'`, so it never matches what
the source code actually imports (`$app/env`) — Vite falls through to
try resolving the literal bare specifier `$app/env`, which does not
exist for plain Vitest (no SvelteKit plugin, no runtime), and fails with
`Cannot find module '$app/env'`. Fixed by renaming the alias key only;
the stub file path is untouched. Confirmed fleet-wide: exactly the
string `'$app/environment':` at the start of an alias entry, in 7 of the
332 forms whose `vitest.config.ts` stubs this module at all — the other
325 don't exercise `browser`/`dev`/etc. from a Vitest-covered file, so
they never needed the alias and are unaffected either way.

This is an ongoing convention, not a one-shot migration: a newly
authored Vitest suite that stubs `$app/environment` for its store tests
would reintroduce the same mismatch, so `--check` is the CI drift
detector.

Usage:
  bin/svelte-vitest-app-env-alias-fix <slug>...        # named forms
  bin/svelte-vitest-app-env-alias-fix --all            # every form with a vitest.config.ts
  bin/svelte-vitest-app-env-alias-fix --dry-run --all  # show what would change
  bin/svelte-vitest-app-env-alias-fix --check --all    # CI drift check (non-zero on drift)
```

<h2 id="sync-form-tasks-checkboxes"><code>bin/sync-form-tasks-checkboxes</code></h2>

```text
Check off stale per-form tasks.md/plan.md items whose artefact exists.

Every form's `forms/<slug>/tasks.md` (and `plan.md`) began life as
`bin/create-form`'s scaffold checklist. Fleet-wide tooling since then has
built almost all of that work directly (SQL migrations, generated
XML/FHIR/protobuf/OpenAPI, front-end-with-html/, front-end-with-svelte/,
back-end-with-axum/, doc/ pages, ...) without ever going back to tick the
original per-form checklist -- so ~1900 `- [ ]` lines across the fleet
describe work that is now actually done. The living, actually-maintained
backlog is the root `tasks.md`; this tool only closes the loop on these
stale per-form snapshots so they stop misleading a reader into thinking
the work is outstanding.

Deliberately conservative: a line is only ever flipped to `- [x]` when
*every* backtick-quoted token on it is a real, existing, non-empty file or
directory relative to that form's own directory (a small PATH_ALIASES map
covers two known post-scaffold reorgs -- `spec.md` -> `spec/index.md`,
`schema.sql` -> `sql/schema.sql` -- so lines written before those moves
aren't blocked by a rename that isn't a missing artefact). A line with no
backtick-quoted path token, or with any backtick span that looks like a
command invocation (contains a space, e.g. `bin/test-form <slug>` or
`cargo test`) rather than a path, is left untouched -- verifying "does
`cargo test` pass" requires a live Postgres per crate and is far too slow
to run fleet-wide here (~45s/crate observed).

A second, narrower whitelist (`PROSE_PREDICATES`) handles the highest-
frequency backtick-free scaffold phrasings (e.g. "Add Playwright
end-to-end tests", "Create SQL migration files") whose completion is
independently, mechanically verifiable against on-disk structure or
fleet-wide gates already documented in `AGENTS.md` (a form's `sql/`
directory being non-empty, a `*.test.ts` file existing in its engine
directory, `localStorage` actually appearing in its front-end source, ...).
Every other prose-only item -- anything not an exact match in that
whitelist, including real, still-outstanding work like clinical safety
case documentation, a GDPR DPIA, Zod schemas, or NHS PDS integration --
is left untouched rather than guessed at. This tool only ever adds `[x]`;
it never removes one or edits surrounding text.

Usage:
  bin/sync-form-tasks-checkboxes [--check] [--all|<slug>...]

--check reports the pending count per form (and exits 1 if any are
pending) without writing. Default applies the fix. With no slug and no
--all, defaults to every form (via bin/forms-as-kebab-case). Sweeps both
`tasks.md` and `plan.md` in each form directory.
```

<h2 id="sync-from-skel-to-forms"><code>bin/sync-from-skel-to-forms</code></h2>

_No header documentation._

<h2 id="test"><code>bin/test</code></h2>

```text
https://github.com/sixarm/unix-shell-script-kit
```

<h2 id="test-axum-project"><code>bin/test-axum-project</code></h2>

```text
https://github.com/sixarm/unix-shell-script-kit
```

<h2 id="test-axum-routes"><code>bin/test-axum-routes</code></h2>

```text
bin/test-axum-routes — require each listed form to register a domain controller.

Check the application's routes function and the nested seed path. Exclude
framework, OpenAPI and authentication endpoints from the domain check.
```

<h2 id="test-benchmarks"><code>bin/test-benchmarks</code></h2>

```text
bin/test-benchmarks — run every benchmark in the repository. Delegate of
 `make test-benchmarks`.

 Two kinds:
   - the HTML scoring engines, timed over their personas by bin/benchmark-engines
     (µs per JSON clone and grade, with no --max-us threshold here);
   - the Rust scoring engines, with criterion: `cargo bench` in every Axum crate
     that has a benches/ directory (five of the seven crates with a Rust engine:
     cardiology-request, cardiology-response and the neurodiversity-adjustment
     trilogy). Criterion keeps its history in each crate's target/criterion/ and
     reports a change against the previous run.

 Usage:
   bin/test-benchmarks              # both kinds, every form
   bin/test-benchmarks <slug>…      # both kinds, named forms
```

<h2 id="test-blank-assessment"><code>bin/test-blank-assessment</code></h2>

```text
bin/test-blank-assessment — check that a blank form gives no reassuring result.

Per spec/incomplete-assessment/. Grades each form's blank state with its HTML
engine and fails if any band, status or recommendation in the result says that
all is well: "normal", "low risk", "eligible", "no action" and so on. The Svelte
engine is covered through bin/test-engine-parity, which compares the two on the
blank form as well. For the reviewed cases in etc/single-cleared-answers.json
also clear each required answer in turn and check both engines against the
expected incomplete output and flag.

A word can be right on a blank form ("routine" is the referral's default
priority, say). Those are in etc/blank-assessment-allowed.tsv: form, field,
value and the reason it is not a finding about the patient.

Usage:
  bin/test-blank-assessment [--verbose] [<slug>...]

  --verbose   also print the forms that pass, with their blank result

Exits 1 if a blank form gives a reassuring result that is not on the list.
```

<h2 id="test-client-api-paths"><code>bin/test-client-api-paths</code></h2>

```text
bin/test-client-api-paths — check that every front-end `/api/...` path is documented in OpenAPI.

Scans every form's HTML (`front-end-with-html/js/*.js`) and Svelte
(`front-end-with-svelte/src/**/*.{ts,js,svelte}`) client code for string or
template-literal API paths starting with `/api/` (ignoring comments), and
asserts each normalized path exists in `forms/<slug>/openapi/combined/openapi.yaml`.

Usage:
  bin/test-client-api-paths [--verbose] [<slug>...]
  bin/test-client-api-paths --help
```

<h2 id="test-clinical-promotion"><code>bin/test-clinical-promotion</code></h2>

```text
bin/test-clinical-promotion — validate per-form clinical promotion records.

Checks every `forms/<slug>/promotion.md` (or an explicit `--file <path>`)
against `spec/clinical-promotion/index.md` (Phase 15 P1-08):
  - All nine required sections must be present as Markdown headings.
  - Every required section must have a non-empty body with no placeholder text
    (`TBD`, `TODO`, `FIXME`, or angle-bracket template placeholders).
  - `Release commit` must include an immutable 40-character hexadecimal SHA.

No form need have a record; a form without one is not promoted. Every run also
checks that a complete record is accepted and that each fault is rejected.

Usage:
  bin/test-clinical-promotion [--check] [--file <path>] [<slug>...]
  bin/test-clinical-promotion --help
```

<h2 id="test-coverage"><code>bin/test-coverage</code></h2>

```text
bin/test-coverage — measure Rust test coverage with cargo-llvm-cov in each Axum crate.
 Delegate of `make test-coverage`.

 Each crate's tests need a database, so this creates `<form_snake_case>_test` on the
 server named by PGHOST/PGPORT/PGUSER (defaults localhost:5432, postgres), points
 DB_URL at it, and runs etc/llvm-cov.sh, the shared settings (tests/ and the CLI
 binary are left out of the figures). Each crate's JSON report is in
 target/llvm-cov/coverage.json; the summary line per crate is printed at the end.
 Needs: cargo install cargo-llvm-cov, and rust-toolchain.toml's llvm-tools component.
 Across all 383 crates this takes hours: name slugs to run a subset.

 Usage:
   bin/test-coverage              # every form
   bin/test-coverage <slug>…      # named forms
```

<h2 id="test-crypto-inventory"><code>bin/test-crypto-inventory</code></h2>

```text
bin/test-crypto-inventory — fail when an Axum crate's Cargo.lock names a cryptographic
crate that docs/post-quantum-cryptography.md's inventory does not list.

spec/post-quantum-cryptography/ rule 11: "an inventory that cannot go stale". The
inventory is the `crypto-inventory` fenced block in docs/post-quantum-cryptography.md;
this tool reads it, and the `[[package]]` names of each crate's Cargo.lock, and reports
any crate on the watch list below that is locked but not inventoried. A new
cryptographic dependency therefore needs a row in the inventory, in the same commit.

The watch list names crates whose only purpose is cryptography (primitives, TLS,
certificates, tokens, password hashing). It is deliberately wider than what is locked
today.

Usage:
  bin/test-crypto-inventory [--verbose] [--all|<slug>...]
```

<h2 id="test-e2e"><code>bin/test-e2e</code></h2>

```text
bin/test-e2e — run the Playwright smoke + accessibility sweep over form
 front-ends. The HTML harness drives every form's single-page wizard from a
 static server and answers every question of each form (each answer must
 stay, come back after a reload, and reach the report); the Svelte harness
 builds and previews each app, several at a time, checks its welcome route,
 then runs the same answer-retention sweep. The HTML checks include
 both dashboard downloads, wizard import round trips and draft banners. Both
 sweeps also type past the limits of every number question and expect a
 refusal.

 Usage:
   bin/test-e2e [--html] [--svelte] [--all | <slug> ...]

   --html      run the HTML front-end sweep (default if neither flag given)
   --svelte    run the SvelteKit front-end sweep (build + preview per form)
   --all       every form (default when no slugs are listed)
   <slug> ...  restrict to the named forms

 Requires e2e/ deps installed (cd e2e && pnpm install --frozen-lockfile) and browsers
 (cd e2e && pnpm exec playwright install chromium).
```

<h2 id="test-engine-coverage"><code>bin/test-engine-coverage</code></h2>

```text
bin/test-engine-coverage — measure how much of each form's scoring engines its
example cases run, by line, and fail if a form falls below its recorded figure.

Per spec/test-coverage/. The cases are examples/personas.json and optional
assertions in examples/engine-checks.cjs. bin/test-personas
checks the HTML engine's results on them, and bin/test-engine-parity checks that
the Svelte engine gives the same, so every line counted has its result checked.
Vitest is not counted. Lines that ran only while the loader looked for the grader
are not counted either; see bin/lib/engine-coverage.js.

The figure is for scoring logic: the grader, rule and flag modules. Modules of
types, labels, blank forms, helpers, export and import (NO_TARGET) are left out of
it; --files lists them too.

Usage:
  bin/test-engine-coverage [--files] [--missed] [--jobs N] [<slug>...]
  bin/test-engine-coverage --check-baseline [<slug>...]   # what CI runs
  bin/test-engine-coverage --update-baseline              # every form

  --files     print each module's figure
  --missed    print the lines no example case runs
  --jobs N    forms measured at once (default: the number of processors)

etc/engine-coverage-baseline.tsv holds each form's HTML and Svelte figure, in
percent. A figure may not fall. A form that is not listed must reach the target,
99%, so a new form starts there. A "-" is reserved for a documented engine-less form.

Exits 1 if a form cannot be measured or, with --check-baseline, falls short.
```

<h2 id="test-engine-parity"><code>bin/test-engine-parity</code></h2>

```text
bin/test-engine-parity — check that each form's HTML and Svelte scoring engines
give the same result for the same answers.

Per spec/scoring-engine-parity/. Both engines grade every persona in
examples/personas.json, the blank form, and generated answers made by changing
those (seeded, so every run makes the same ones). It compares scores, bands and
statuses, rule IDs with their points, and flag IDs with their priorities. It
does not compare wording or time stamps. bin/lib/parity-adapters.js translates for
the few forms whose two engines lay out the same answers differently.

Known exceptions are in etc/engine-parity-baseline.tsv: one form per line, with
its status and the reason. The list may only shrink: a listed form that now
matches must be taken off it.

Usage:
  bin/test-engine-parity [--generated N] [--verbose] [<slug>...]
  bin/test-engine-parity --update-baseline      # rewrite the exceptions; keeps
                                                # the reasons already recorded

  --generated N   generated answer sets per form (default 300)
  --verbose       show every difference, not the first five

Exits 1 if a form differs, or cannot be compared, and is not a listed exception.
```

<h2 id="test-engine-properties"><code>bin/test-engine-properties</code></h2>

```text
bin/test-engine-properties — deterministic property-based tests for scoring engines.

Per tasks.md Phase 15 P2 ("Property-based tests for scoring engines, starting
with the forms whose mutation score is lowest in etc/mutation-baseline.tsv"):

For each selected form (or the lowest-mutation forms via `--lowest-mutation N`,
or all 380 scored forms by default), generates seeded property-based inputs by
recombining persona values, clearing fields, perturbing numeric boundaries,
and permuting arrays, then verifies seven universal engine invariants on both
HTML and Svelte stacks:

  1. Purity / input immutability — grading never mutates the input state.
  2. Determinism — grading the same state twice yields identical JSON.
  3. Numeric & text hygiene — no NaN, Infinity, or literal "NaN"/"undefined"
     strings in any output value.
  4. Percentage bounds — completenessPercent (and similar 0..100 ratios) stays
     within [0, 100].
  5. Flag contract — every emitted flag is an object with a valid priority,
     and no list that a Svelte page keys by id holds the same id twice.
  6. Cross-stack parity — HTML and Svelte produce identical graded substance.
  7. No low-risk band beside a high-priority flag (LOW_BAND_EXEMPT lists the
     forms whose band measures something else, with the reason).

Usage:
  bin/test-engine-properties [--trials N] [--seed N] [--lowest-mutation K] [--verbose] [<slug>...]
  bin/test-engine-properties --help
```

<h2 id="test-engine-sql-values"><code>bin/test-engine-sql-values</code></h2>

```text
bin/test-engine-sql-values — check that each form's SQL can store what its
scoring engines return.

Per spec/incomplete-assessment/. An engine withholds a result as null or '', so
the grade table must allow both, in the engine's own words. This grades every
persona, the blank form and generated answers (the ones bin/test-engine-parity
makes) with the HTML and Svelte engines, and compares each result with the
column of the same name (camelCase to snake_case) in the form's sql/:

  scores and bands   the grade tables (grade, grading, else *_result, *_score)
  flags              the flag tables
  fired rules        the rule tables

It reports null for a NOT NULL column, a string the column's CHECK ... IN list
refuses, and a string longer than its VARCHAR(n). A field whose column has
another name is checked when etc/engine-sql-values-names.tsv pairs them (form,
field, column). Any other is not: --unmatched lists the CHECKed or numeric grade
columns that no field reached, and the fields that reached none.

Known exceptions are in etc/engine-sql-values-allowed.tsv: form, column, value,
reason. The list may only shrink: an exception no longer needed must be removed.

Usage:
  bin/test-engine-sql-values [--generated N] [--unmatched] [<slug>...]

  --generated N   generated answer sets per form (default 300)

Exits 1 if a value would be refused and is not a listed exception.
```

<h2 id="test-engines"><code>bin/test-engines</code></h2>

```text
bin/test-engines — headless smoke gate for every HTML front-end scoring
engine.

The HTML front-ends carry a pure scoring engine in js/ (types + rules +
grader + flags, sometimes under domain-specific filenames such as
nihss-grader.js). This gate loads each form's engine via the shared
bin/lib/engine-loader.js — real dynamic import() for the ES-module engines
(the fleet-wide state since the 2026-07 conversion), a vm sandbox for any
classic-script stragglers — discovers the grader and the default-state
factory, runs the grader over the default state, and asserts a structured
result. It catches engines that throw on load (a syntax or import
regression) or that fail to produce a well-formed grade, without a browser.

Outcomes per form:
  PASS   engine loaded, grader ran over the default state, structured result
  SKIP   grader or default factory could not be discovered (reported, not
         failed — some forms compute inline in form-app.js)
  NONE   the form declares it has no engine BY DESIGN via a
         front-end-with-html/js/.no-engine marker file (first line = why);
         documentation-only forms with no derived status
  FAIL   an engine module threw on load/import, or the grader returned junk

Usage:
  bin/test-engines                 # every form
  bin/test-engines <slug> ...      # only the named forms
  bin/test-engines --verbose       # list every form's outcome + detail
  bin/test-engines --skip-summary  # group the SKIPs by reason class, with
                                   # counts and slugs, so the unblock work
                                   # can be planned per category
  bin/test-engines --probe <slug>  # show every grader candidate's probe
                                   # score for one form (discovery debug)

Exit status is non-zero if any form FAILs. SKIPs never fail the gate but are
summarised so coverage is honest.
```

<h2 id="test-examples-conformance"><code>bin/test-examples-conformance</code></h2>

```text
bin/test-examples-conformance — check example fixtures against SQL schema.

Each form's examples/assessment.json is an entity-keyed, camelCase filled-form
fixture. Its shape must track the form's sql/ migrations (the source of truth):
every top-level key must name a real table, and every property must name a real
column of that table. This gate catches fixtures that drift after a schema
change — a renamed column, a dropped table, a typo'd property.

Name matching is separator-insensitive: a JSON key and a SQL identifier match
when they are equal after lowercasing and removing underscores. This tolerates
the ambiguous digit boundaries in legacy identifiers (countryAsIso31661Alpha2
<-> country_as_iso_3166_1_alpha_2) without a brittle camel<->snake round-trip.

A light type check also flags a numeric column holding a boolean value, or a
boolean column holding a number — hard mismatches that indicate real drift.

Usage:
  bin/test-examples-conformance            # every form
  bin/test-examples-conformance <slug> ... # only the named forms

Exit status is non-zero if any fixture does not conform, with one line per
problem.
```

<h2 id="test-flag-priority"><code>bin/test-flag-priority</code></h2>

```text
bin/test-flag-priority -- check that every safety-flag priority a form's
engines can emit is one its SQL accepts.

Per spec/flag-priority/index.md. For each form, the allowed values come from the
`CHECK (priority IN (...))` of its sql/*flag*.sql tables. They are compared with:

  - every literal `priority: '...'` in the HTML and Svelte scoring engines,
    including both sides of a `cond ? 'a' : 'b'`;
  - every flag priority in examples/personas.json "expected";
  - every value in a `Priority` type or `priority` property type.

Forms with no flag table, or no CHECK on it, are skipped and counted.

Usage:
  bin/test-flag-priority [--fix] [<slug>...]

  --fix   where the CHECK omits 'urgent', rewrite it to the CHECK's own top level
          ('critical' if listed, else 'high') in the engines and their types. Regenerate the personas
          afterwards with bin/test-personas --update and review the diff.

Exits 1 if any form emits a priority its SQL rejects.
```

<h2 id="test-form"><code>bin/test-form</code></h2>

```text
test-form: test one form directory in this project for implementation

 Syntax:

     test-form <form-name-slug>

 Example:

     test-form pre-operative-assessment-by-clinician

 Structural checks print "Error: ..." lines and the script exits non-zero
 if any check failed. The Axum crate's `cargo test` is the only executable
 gate (it needs the Rust toolchain and a running Postgres).
```

<h2 id="test-form-namespacing"><code>bin/test-form-namespacing</code></h2>

```text
bin/test-form-namespacing — every layer of every form is namespaced by its slug.

The conformance test for [`spec/form-namespacing/`](../spec/form-namespacing/).
Per form it checks:

    sql/                      every CREATE TABLE is qualified with the form's schema
    openapi/combined/         every path starts with /api/<slug>/, every operation is
                              tagged <slug>, and x-namespace names the form
    openapi/*.yaml            the same tag and x-namespace on each per-entity file
    front-end-with-svelte/    src/routes/ holds only <slug>/ and SvelteKit root files, and every
                              link and goto() to a path of this site stays under /<slug>/
    xml/*.xml                 the root element carries xmlns="https://formexamples.github.io/<slug>/xml"
    fhir/r5/, examples/,      no UUID is shared with another form (each form's example
    xml/                      ids are UUIDv5 names within it; see bin/lib/example_ids.py)
    schema names              no two forms' SQL schemas are equal within 63 bytes

Browser storage keys are checked by `bin/browser-storage-namespace --check --all`,
and the mechanical rewrites by `bin/sql-schema-namespace` and `bin/axum-api-namespace`.

Usage:
  bin/test-form-namespacing [--verbose] [<slug>...]   # default: every form
```

<h2 id="test-persona-options"><code>bin/test-persona-options</code></h2>

```text
bin/test-persona-options — personas answer only what the form offers.

bin/test-persona-options [--verbose] [<slug>...]

A persona is set on the engine and the browser as state, so it can hold a value
that no control offers: a role of "nurse" where the list has
"nurse-practitioner". Such a persona tests a form nobody can fill in, and the
form's SQL CHECK refuses its value. This reads the choices each Svelte step
offers and checks every persona answer against them. A field is checked where a
control bound to exactly that part of the state lists its choices.

Answers already wrong when the check was written are listed in
etc/persona-options-baseline.tsv, which may only shrink.
```

<h2 id="test-personas"><code>bin/test-personas</code></h2>

```text
bin/test-personas — verify hand-authored scoring personas against the engine.

A persona is a realistic filled-in form state in the scoring engine's own
shape, plus the grade the engine must produce for it. Authors write the
state and a short description; this tool computes `expected` by running the
engine (--update) and later verifies it still matches (--check). The
personas double as worked examples and as a regression oracle for the
scoring logic — richer than the type-defaulted examples/assessment.json
fixtures, which are empty and score to the baseline.

Grader output keys stamped with the current wall-clock time (timestamp,
gradedAt, generatedAt, …) are stripped before storing and comparing, so an
engine that stamps its result with `new Date()` is still coverable — its
score is deterministic even though the stamp is not.

A persona may carry an `options` object, passed verbatim as the grader's
second argument. This exists to pin an injected clock: family engines whose
whole OUTPUT derives from "today" (the waiting-list cards' waiting-time
bands, for instance) accept `{ todayIso }` there — without pinning it the
recorded expected would rot daily, so those personas set
`"options": { "todayIso": "2026-08-26" }`.

The wall clock is FROZEN while a persona is graded: `new Date()` and
`Date.now()` return the file's `clock` (or a persona's own `clock`, or the
tool's default DEFAULT_CLOCK) for the duration of the grader and flags
calls. Engines that compare a review / expiry / certification date against
"today" therefore produce the same flags on every run, so their personas
never rot. Engines that inject a clock through `options` are unaffected.

SPLIT ENGINES — flags pinned too. Many engines fold their flags into the
grader result; others export the flag detector separately (form-app.js
composes the two at render time). For those, the oracle also calls the
flags function and stores its output under `expected.<flagsKey>`, so a
persona pins the flags as well as the grade. The flags function is
`flagsHint` if set, else the engine loader's discovered detector; set
`"flagsHint": false` to opt out. It is only consulted when the grader
result carries no flags of its own. The storage key mirrors the
function name (or fills the grader's own empty list, which form-app.js may
treat as a placeholder): a detector named *Issue* stores `flaggedIssues`,
*Additional* stores `additionalFlags`, else `flags`. A grader that returns
a bare classification (a string or number) is wrapped as
`{ value, <flagsKey> }` so the flags have somewhere to live.

The detector's CALL CONTRACT must match form-app.js, or the pinned flags
would silently differ from what the UI shows: detectors variously take
(state), (state, grade), (state, grade.totalScore), or several grade
fields. `flagsArgs` spells the arguments out — each entry is "state",
"result", "result.<dot.path>" into the grader result, or "options" — and
defaults to ["state", "result"]. Copy it from the form-app.js call site.

Persona file: forms/<slug>/examples/personas.json
  {
    "engine": "front-end-with-html",
    "graderHint": "calculateApgarGrade",     // optional: pin the entry fn
    "flagsHint": "detectFlaggedIssues",      // optional: pin the flags fn
                                             // (false = never pin flags)
    "flagsArgs": ["state", "result.timepoints"], // optional: call contract,
                                             // default ["state", "result"]
    "clock": "2026-09-03T12:00:00Z",         // optional: frozen "now"
    "personas": [
      { "name": "reassuring", "description": "...", "state": { ... },
        "options": { "todayIso": "2026-08-26" },  // optional 2nd grader arg
        "clock": "2027-01-01T00:00:00Z",          // optional per-persona
        "expected": { ... } }                 // filled by --update
    ]
  }

Usage:
  bin/test-personas                 # verify every form's personas (default)
  bin/test-personas <slug> ...      # only the named forms
  bin/test-personas --update [...]  # (re)compute and write `expected`
  bin/test-personas --verbose [...] # one line per persona (PASS/FAIL)

The summary line reports BOTH forms and personas ("forms 3/3, personas
9/9"): a form counts as PASS only when every one of its personas passes.

Exit status is non-zero if any persona's recorded expected differs from the
engine's output (or the grader cannot be run). Forms without a personas.json
are simply skipped.
```

<h2 id="test-pq-tls"><code>bin/test-pq-tls</code></h2>

```text
bin/test-pq-tls — measure the negotiated TLS 1.3 key-exchange group between an
Axum crate and a TLS-enabled PostgreSQL server (spec/post-quantum-cryptography/ rule 9).

Starts (or connects to) a TLS 1.3 PostgreSQL server configured with:
  ssl = on
  ssl_min_protocol_version = 'TLSv1.3'
  ssl_groups = 'X25519MLKEM768:X25519:prime256v1'

Places a transparent, passive TCP relay in front of PostgreSQL that parses the
unencrypted TLS 1.3 ServerHello `key_share` extension (0x0033) on every
connection, runs the target Axum crate's tests over `sslmode=verify-full`, and
fails if zero TLS handshakes occurred or if ANY connection settled on a
classical group instead of `X25519MLKEM768` (IANA named group 0x11ec).

Usage:
  bin/test-pq-tls [--crate <slug>] [--target-host HOST --target-port PORT --ca-cert PATH]
  bin/test-pq-tls --help
```

<h2 id="test-reference-cases"><code>bin/test-reference-cases</code></h2>

```text
bin/test-reference-cases — check both scoring engines against worked examples
that were not computed by an engine.

bin/test-personas --update takes its expected results from the engine, so a
wrong formula becomes the expected answer. A reference case is worked by hand
from the instrument's publication, and no tool here writes one:
forms/<slug>/examples/reference-cases.json

  { "cases": [ {
      "name":       what the case shows,
      "source":     the publication the rule comes from,
      "working":    the sum, worked by hand,
      "set":        { "section.field": value },   answers, over the blank form
      "expected":   { "score": 4 },               results, by path, in the layout
                                                  bin/test-engine-parity compares
      "flags":      [ "FLAG-ID" ],                flags that must be raised
      "notFlags":   [ "FLAG-ID" ]                 flags that must not be
  } ] }

Every form that docs/instruments.md calls a "Published method" must have at
least one case, unless etc/reference-cases-missing.tsv says why not (that list
may only shrink). These cases have not been checked by a clinician.

Usage:
  bin/test-reference-cases [--verbose] [<slug>...]
```

<h2 id="test-security-policy"><code>bin/test-security-policy</code></h2>

```text
bin/test-security-policy — check SECURITY.md and security.txt against spec/security-policy/.

Asserts:
  * SECURITY.md has every required section heading;
  * formexamples.github.io/static/.well-known/security.txt (RFC 9116) has Contact,
    Expires, Policy and Canonical;
  * Expires is in the future and within one year;
  * the Contact address matches the address in SECURITY.md.

Usage: bin/test-security-policy
Exit status: 0 if the policy is intact, 1 otherwise.
```

<h2 id="test-sql-apply"><code>bin/test-sql-apply</code></h2>

```text
test-sql-apply: apply each form's numbered SQL migrations, in filename
 order, to a fresh scratch PostgreSQL database. This is the gate that
 proves the sql/ directory is a working migration set (no missing
 extensions, no child-before-parent ordering, no duplicate CREATEs, no
 syntax errors) — not just files that look right.

 Syntax:

     test-sql-apply              # gate every form
     test-sql-apply <slug> ...   # gate only the named forms

 Environment:

     PGHOST (default localhost), PGPORT (default 5432),
     PGUSER (default postgres) — connection for createdb/dropdb/psql.

 Exit status is non-zero if any form fails, with one line per failure
 naming the first file that errored and the first error line.
```

<h2 id="test-tools"><code>bin/test-tools</code></h2>

```text
bin/test-tools — exercise every Lily-system tool's --check / --counts /
 --help modes and confirm contract drift is zero across the corpus.

 A green run means:
   • every per-form Lily HTML conforms to the class contract,
   • every per-form Lily Svelte conforms to the canonical UI shape,
   • the Lily HTML + Svelte upstream snapshots match what is pinned,
   • every form has an up-to-date spec.md,
   • the conformance tracker reports 0 PARTIAL and 0 TODO.

 Usage: bin/test-tools

 Exits non-zero on first failing check.
```

<h2 id="test-tutorials"><code>bin/test-tutorials</code></h2>

```text
bin/test-tutorials — honest, fast doc-rot check for docs/tutorials/.

 What it does
 ------------
 For every `docs/tutorials/*.md` file it:
   1. extracts the fenced ```sh code blocks (only ```sh, not ```ts/```json/…);
   2. scans each line for `bin/...` and `forms/...` path tokens;
   3. asserts each referenced path is real:
        • bin/<tool>            — must exist; if it has no filename extension
                                  (a directly-invoked shell tool such as
                                  bin/create-form) it must also be executable.
                                  Scripts with an extension (bin/foo.py) are
                                  invoked via an interpreter (python3 foo.py),
                                  so only existence is required.
        • forms/<slug>/...      — must exist, UNLESS it is a disposable example
                                  the tutorial itself creates then deletes
                                  (any path matching forms/example-*), which is
                                  skipped.

 What it does NOT do
 -------------------
 It starts no servers, runs no builds, and executes none of the tutorial
 commands. It is a static reference check: it catches a tutorial pointing at a
 tool or form path that has been renamed or removed (doc rot). It is fast and
 deterministic.

 Usage: bin/test-tutorials
 Exit status: 0 if every referenced path resolves, 1 otherwise.
```

<h2 id="test-unread-answers"><code>bin/test-unread-answers</code></h2>

```text
bin/test-unread-answers — every answer a form collects is read by an engine,
or listed as not scored.

An answer nobody reads can look as if it counts: the 2026-12-31 audit found a
reaction's seriousness and an examination's extent collected and never graded.

The answers of a form are the leaf names of its filled and blank states. One
is read when its name appears in an engine source file of either front end.
Names, contact details, identifiers and free-text notes are never scored and
are not listed. Every other unread answer is a line "<slug> <tab> <field>" in
etc/unread-answers-baseline.tsv, which may only shrink.

This is a search for the name, not proof of use: an engine that reads a whole
section without naming its fields lists them here, and a name mentioned only
in a message counts as read.

Usage:
  bin/test-unread-answers [--update-baseline] [<slug>…]
  bin/test-unread-answers --help
```

<h2 id="test-vendored-uniformity"><code>bin/test-vendored-uniformity</code></h2>

```text
bin/test-vendored-uniformity — verify vendored assets are byte-identical
across every form.

The fleet vendors one asset set per form that must be identical everywhere:
the 45-stylesheet Lily theme catalogue in each front-end. The tools that
re-sync it (bin/svelte-theme-css-sync, bin/html-theme-locale-select-refactor)
compare against the local Lily checkout, which CI does not have — so this
gate proves the CI-checkable half of the same invariant: every form carries
the SAME bytes as the rest of the fleet. Upstream currency (fleet vs the
pinned checkout) remains the maintainer-run half, guarded locally by those
tools' --check modes and bin/lib/lily_pin.py.

ThemePicker/LocalePicker/TextSizePicker/SharePicker (and their locales.ts
data companion) were vendored copies until bin/svelte-lily-pnpm-migrate
(2026-09) replaced them fleet-wide with real pnpm dependencies on
@lilydesignsystem/svelte-{theme,locale,text-size,share}-picker (usually
consolidated behind @lilydesignsystem/svelte-picker-bar) — see
forms/lily-svelte-helpers-version.md. `DateTimePicker.svelte`, the one
remaining vendored Svelte helper, was deleted fleet-wide by
bin/svelte-lily-picker-defaults (per spec/lily-design-system-svelte-with-
picker-bar/): it was vendored but never wired into any route/layout/step in
any of the 356 forms, an unneeded vendored component per that spec's own
"retire" directive. There is nothing left to hash for any of the five
helpers: every form now either imports the same published package or has
deleted the file outright, both stronger uniformity guarantees than a
byte-compare ever was.

Checked per form:
  front-end-with-svelte/static/themes/*.css           (all 356 identical)
  front-end-with-html/css/themes/*.css                (identical, except the
      four THEME_COLLISION_SLUGS forms, whose page content collides with
      theme selectors and which bin/html-theme-locale-select-refactor
      deliberately skips — they are exempted here for the same reason)

The majority hash is the reference: any form whose copy differs from the
fleet majority is reported. Exit is non-zero on any outlier.

Usage:
  bin/test-vendored-uniformity            # check the whole fleet
  bin/test-vendored-uniformity --verbose  # list every checked set's hash
```

<h2 id="update"><code>bin/update</code></h2>

_No header documentation._

<h2 id="update-group-b-planspy"><code>bin/update-group-b-plans.py</code></h2>

```text
Update plan.md for the 11 Group B forms whose front-end-form-with-svelte
was just implemented. Replace stub status with accurate "implemented"
status for the SvelteKit patient form, and note the dashboard + Rust
backend remaining.
```

<h2 id="verify-blank-submit"><code>bin/verify-blank-submit</code></h2>

```text
bin/verify-blank-submit — for every HTML wizard, load the page fresh
 (its own default/blank state) and click #submit-btn immediately,
 asserting the wizard never crashes on a blank submission attempt.
 The cheapest, fleet-safe answer to "the wizard must block invalid
 submissions without crashing" — see e2e/verify-blank-submit.mjs's own
 header for why the literal per-form example-invalid.json + expected-
 errors-list ask is out of mechanical scope.

 Usage:
   bin/verify-blank-submit [<slug> ...]

   <slug> ...  restrict to the named forms (default: every form with a
               #submit-btn)

 Requires e2e/ deps installed (cd e2e && pnpm install --frozen-lockfile) and browsers
 (cd e2e && pnpm exec playwright install chromium).
```

<h2 id="verify-personas"><code>bin/verify-personas</code></h2>

```text
bin/verify-personas — for every eligible form, drive the real wizard
 through a headless browser for EVERY entry in examples/personas.json:
 inject that persona's state via window.__FORM_STATE__.setState(), click
 the real #submit-btn, and check the normalized visible report and flags
 against the pinned browser fixture. Only a named persona with matching
 validation errors can pass without submitting. The separate bin/test-personas
 checks the unedited answers against the scoring engine.

 Scoped to forms with a #submit-btn + window.__FORM_STATE__ wizard shape
 and a real examples/personas.json. Forms missing either are reported as
 SKIP, not silently omitted.

 Usage:
   bin/verify-personas [<slug> ...]

   <slug> ...  restrict to the named forms (default: every eligible form)

 Requires e2e/ deps installed (cd e2e && pnpm install --frozen-lockfile) and browsers
 (cd e2e && pnpm exec playwright install chromium).
```

<h2 id="protobufgenerate-protobuf-representationspy"><code>bin/protobuf/generate-protobuf-representations.py</code></h2>

```text
Generate Protocol Buffers (.proto) representations from SQL migrations.

For each form's sql/ directory, parses CREATE TABLE statements
and writes one .proto file per top-level SQL entity into protobuf/.

Conventions documented in AGENTS/protobuf.md:
  - syntax = "proto3";
  - package form_examples.<form_slug_in_snake_case>;
  - PascalCase message name per table, snake_case fields, sequential field
    numbers starting at 1.
  - assessment_<section> child tables fold into the assessment.proto
    message (mirrors the FHIR R5 and XML generators).
  - SQL CHECK (... IN (...)) constraints become proto enums with a
    leading _UNSPECIFIED = 0 value.
```

<h2 id="openapigenerate-openapi-combinedpy"><code>bin/openapi/generate-openapi-combined.py</code></h2>

```text
bin/openapi/generate-openapi-combined.py — one combined OpenAPI spec per form.

The per-entity OpenAPI files (generate-openapi-representations.py) each describe
a single table. API consumers (Swagger UI, client codegen) want ONE document
per form, so this merges every `forms/<slug>/openapi/*.yaml` into a single
`forms/<slug>/openapi/openapi.yaml` — the union of their `paths` and
`components.schemas`, under a form-level `info` block. Paths and schema names do
not collide across a form's entities, so the union is unambiguous.

The per-entity files describe every SQL table, but not every table has a route.
The combined document is what a crate serves at `GET /api/<slug>/openapi.yaml`, so it
keeps only the paths the crate's controllers declare, and the schemas those use.
Where a table's own controller (`controllers/<table>.rs`) serves it under another
path than the generated plural, such as `/api/<slug>/people` for `person`, the document
uses the served path. A column `sql/` declares but the crate's table lacks is left
out, so the document describes what is sent. Property names are camelCase, as the crates send them; the
per-entity files keep the SQL column names, because they describe storage.

Routes no SQL table describes, such as a dashboard or a `submit` action, are
documented by hand in `forms/<slug>/openapi/hand/routes.yaml`, a fragment with
`paths` and, if it needs them, `components.schemas`. It is merged in as written.
Every document also describes `GET /api/<slug>/openapi.yaml` itself, and an operation the
crate does not serve, such as a `PUT` a hand-written controller lacks, is left out.

`--check` fails when a combined document is stale, and when a route the crate
serves is not documented, or a documented one is not served, method by method,
and when two operations share an `operationId`.

Generated artefact: do not hand-edit. Idempotent.

Usage:
  bin/openapi/generate-openapi-combined.py          # every form
  bin/openapi/generate-openapi-combined.py <slug>…  # only named forms
  bin/openapi/generate-openapi-combined.py --check  # exit non-zero if stale
```

<h2 id="openapigenerate-openapi-representationspy"><code>bin/openapi/generate-openapi-representations.py</code></h2>

```text
Generate OpenAPI 3.1 (.yaml) representations from SQL migrations.

For each form's sql/ directory, parses CREATE TABLE statements
plus COMMENT ON TABLE / COMMENT ON COLUMN, and writes one .yaml file per
SQL table into openapi/.

Conventions documented in AGENTS/openapi.md:
  - One .yaml per table, because each table has its own routes.
  - openapi: 3.1.0
  - info.title = "<Form Slug Titlecased> — <Resource>"
  - info.description = COMMENT ON TABLE (or the table name if absent)
  - Five operations per resource: GET list, POST create, GET by-id,
    PATCH update, DELETE.
  - Property descriptions sourced from COMMENT ON COLUMN.
  - required = NOT NULL columns except id.
  - CHECK (... IN (...)) constraints become string enums.
```

<h2 id="back-end-with-axumgenerate-axum-agentspy"><code>bin/back-end-with-axum/generate-axum-agents.py</code></h2>

```text
bin/back-end-with-axum/generate-axum-agents.py — back-end AGENTS.md docs.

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
```

<h2 id="back-end-with-axumgenerate-back-end-with-axum-setuppy"><code>bin/back-end-with-axum/generate-back-end-with-axum-setup.py</code></h2>

```text
Generate setup script for subprojects from SQL migration files.

For each form's sql/ directory, parses CREATE TABLE statements and
emits a `setup.sh` script containing:

- Create application databases for development, test, production (if not exists).
- Create Cargo Axum commands to generate scaffolds.

Tables are scaffolded in the same order as the form's sql/ 
so that FK targets already exist when referencing tables are created.

Axum field-type syntax:

- Types: string, text, int, bigint, float, double, bool, date, ts, uuid,
  json, jsonb, blob, references, references:<col>
- Suffix `!` marks NOT NULL, suffix `^` marks UNIQUE, no suffix means nullable.
- `id`, `created_at`, `updated_at` are added automatically by Axum and are
  therefore skipped here.
```

<h2 id="back-end-with-axumgenerate-rust-docspy"><code>bin/back-end-with-axum/generate-rust-docs.py</code></h2>

```text
Insert rustdoc on undocumented `pub` items in the Axum back-end crates.

Idempotent: skips items that already carry a doc comment. Operates line-by-line
with brace/context tracking so struct fields and enum variants are distinguished
from top-level items, and so function bodies are never touched.
```

<h2 id="sqlgenerate-sql-combinedpy"><code>bin/sql/generate-sql-combined.py</code></h2>

```text
Combine each form's numbered SQL migrations into one sql/schema.sql file.

For each form with a `sql/` directory, concatenates every
`NN-*.sql` migration file (in numeric order) into a single `schema.sql`
file at `forms/<slug>/sql/schema.sql`. The combined file is
a convenience rollup of the whole schema suitable for one-shot apply in
development databases, editor inspection, or LLM context windows.

The generator only consumes files whose name begins with a digit; it
ignores `schema.sql` itself so re-running is idempotent.
```

<h2 id="sqlgenerate-sql-commentspy"><code>bin/sql/generate-sql-comments.py</code></h2>

```text
Add missing COMMENT ON TABLE and COMMENT ON COLUMN statements to every
numbered SQL migration file.

For each form's sql/NN-*.sql file, this generator:

- Parses every CREATE TABLE statement and its column definitions.
- Detects existing `COMMENT ON TABLE <name>` and
  `COMMENT ON COLUMN <table>.<column>` entries already present anywhere in
  the same file.
- Appends a `COMMENT ON TABLE` for every table that lacks one, and a
  `COMMENT ON COLUMN` for every column that lacks one, to the end of the
  file.
- Leaves existing comments untouched; re-running is idempotent.

Comment text is produced by a simple heuristic (well-known columns like
`id`, `created_at`, `updated_at`, FK columns, CHECK-constrained enum
columns) with a humanized column name as a fallback. The intent is
correctness-by-presence, not clinical precision; domain experts can later
edit individual comments where the heuristic is too generic.
```
