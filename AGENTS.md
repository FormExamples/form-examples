# Medical Forms

Medical forms monorepo for structured clinical assessments, patient intake,
cardiovascular risk calculators, administrative healthcare documents, privacy
notices, and staff training checklists. Each form collects data via a
single-page, step-by-step questionnaire, applies a deterministic scoring or grading
engine, and generates a clinical report with flagged issues.

## Spec-driven development

The system spec lives in [`spec.md`](spec.md) at the repo root. Each form
has its own domain spec directory [`forms/<slug>/spec/`](forms/AGENTS.md)
(`index.md` + a `README.md` symlink).
Update specs before changing code; regenerate derived artefacts after
schema changes. See `spec.md` §10 for the spec-driven workflow.

## Documentation

- [`docs/index.md`](docs/index.md) — guides (architecture, data model,
  generator pipeline, scoring engines, Lily, back end, verification, i18n,
  tools reference) and [`docs/tutorials/`](docs/tutorials).
- [`arc42/index.md`](arc42/index.md) — full arc42 architecture document.
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — how to work in this repo and the
  verify gates.

## Tools

### Structure and validation

- `bin/forms-as-kebab-case` — list all form directory slugs
- `bin/test` — run all form validation tests
- `bin/test-form <slug>` — test a single form by slug
- `bin/test-sql-apply [<slug>…]` — apply every form's numbered SQL migrations in order to a fresh scratch Postgres database; the executable gate for `sql/` correctness
- `bin/test-examples-conformance [<slug>…]` — check each form's `examples/assessment.json` against its `sql/` schema (every key names a real table/column; catches drift after a schema change)
- `bin/test-vendored-uniformity [--verbose]` — verify the vendored theme catalogues (both stacks) are byte-identical across every form. No Lily Svelte component is vendored any more: they are pnpm dependencies. Runs in CI without the Lily checkout; `bin/svelte-theme-css-sync` and `bin/html-theme-locale-select-refactor` check that the themes are current
- `bin/test-e2e [--html] [--svelte] [--all|<slug>…]` — Playwright smoke + axe-core accessibility sweep over form front-ends; both `--html` and `--svelte` also answer every question of each form and check that the answers stay, come back after a reload, and reach the report
- `bin/test-tools` — smoke-test every Lily-system tool's `--check` / `--counts` / `--help` modes
- `bin/test-personas [<slug>…] [--update] [--verbose]` — verify each form's hand-authored `examples/personas.json` (a realistic filled state + the engine's exact expected grade) against its actual scoring engine; `--update` (re)computes `expected`; `--verbose` lists every persona, and the summary counts both forms and personas. Split engines (a separate flag detector that `form-app.js` composes at render time) have their flags pinned too, via `flagsHint` + `flagsArgs` (the detector's exact call contract, copied from `form-app.js` — detectors variously take `(state)`, `(state, grade)`, or specific grade fields, so the contract must be spelled out or the pinned flags would silently differ from the UI). The wall clock is frozen while grading (`clock`, default `2026-09-03T12:00:00Z`) so review-date / expiry / certification flags never rot. Richer regression oracle than the type-defaulted `examples/assessment.json` fixture — several persona sets have found real, verified gaps between a form's documented behavior and what its engine actually does
- `bin/test-reference-cases [<slug>…]` — grade the hand-worked cases in `examples/reference-cases.json` with both engines; every "Published method" in `docs/instruments.md` must have one unless `etc/reference-cases-missing.tsv` gives a reason (that list may only shrink). Write `expected` from the publication, never from the engine's output
- `bin/test-unread-answers [--update-baseline]` — every answer is read by an engine file or listed in `etc/unread-answers-baseline.tsv`, which may only shrink
- `bin/test-engine-parity [--generated N] [--verbose] [--update-baseline] [<slug>…]` — grade every persona, the blank form and generated answers with both the HTML and the Svelte engine and fail if scores, bands, rules or flags differ; exceptions in `etc/engine-parity-baseline.tsv` may only shrink; per [`spec/scoring-engine-parity/`](spec/scoring-engine-parity/)
- `bin/test-engine-coverage [--files] [--missed] [--check-baseline|--update-baseline] [<slug>…]` — line coverage of both engines' scoring logic by the personas; no form may fall below `etc/engine-coverage-baseline.tsv`, and a new form starts at 99%; `--missed` lists the lines to cover; per [`spec/test-coverage/`](spec/test-coverage/)
- `bin/given-family-names [--check] --all|<slug>…` — call the two parts of a name `given_name` and `family_name` in every layer, with a crate migration; per [`spec/person-names/`](spec/person-names/)
- `bin/test-blank-assessment [--verbose] [<slug>…]` — check blank forms and clear each required field in `etc/single-cleared-answers.json` in turn on both engines. Reject reassuring results with a required answer missing. Wholly blank forms have reasoned exceptions in `etc/blank-assessment-allowed.tsv`; per [`spec/incomplete-assessment/`](spec/incomplete-assessment/)
- `bin/test-flag-priority [--fix] [<slug>…]` — check that every flag priority the engines and personas use is in the form's SQL `CHECK`; per [`spec/flag-priority/`](spec/flag-priority/)
- `bin/test-engine-sql-values [--generated N] [--unmatched] [<slug>…]` — grade every persona, the blank form and generated answers with both engines, and fail if the form's SQL refuses a result: null in a `NOT NULL` column, a word outside its `CHECK`, or text over its length; field names that differ from their column are paired in `etc/engine-sql-values-names.tsv`, exceptions are in `etc/engine-sql-values-allowed.tsv`; per [`spec/incomplete-assessment/`](spec/incomplete-assessment/)
- `bin/form-number-range-guard [--check] --all|<slug>…` — stop both front ends grading a number outside its input's `min`/`max` (installs `js/range-check.js` and `RangeGuard.svelte` from `etc/number-range-guard/`); `--check` is the CI drift detector
- `bin/clinical-use-notice [--check] --all|<slug>…` — put the "example only, not for clinical use" notice on every HTML and Svelte page and every PDF; per [`spec/clinical-use-notice/`](spec/clinical-use-notice/)
- `bin/test-engines [<slug>…] [--verbose] [--skip-summary] [--probe <slug>]` — headless smoke gate for every HTML front-end's scoring engine: loads it (real ES-module `import()`, or a `vm` sandbox for any classic-script straggler), runs its grader over the default state, and asserts a structured result. Catches an engine that throws on load or returns malformed output, with no browser. Discovery is by *probing* (`bin/lib/engine-loader.js`): the factory is the zero-arg export building the largest state object, and the grader is the plausibly-named export whose result over that state looks most like a composite (rule + flag arrays, a status-like key) — names only break ties. The earlier name-only heuristic mis-picked sub-axis graders on six verified forms and left 76 forms SKIPped; probing leaves 15 (all genuinely engine-less or factory-less). `--skip-summary` groups the SKIPs by reason class; `--probe` shows every candidate's score for one form
- `bin/test-axum-routes` — assert every Axum crate exposes its domain HTTP API: a crate whose `app.rs` `routes()` wires only `auth::routes()` compiles and has a full data layer but exposes no domain entities over HTTP; fails any crate wiring fewer than two routes
- `bin/test-form-namespacing [<slug>…]` — the conformance test for [`spec/form-namespacing/`](spec/form-namespacing/): every `sql/` table in the form's schema, every combined OpenAPI path under `/api/<slug>/` with every operation tagged `<slug>` and an `x-namespace`, Svelte routes only under `/<slug>/`, every XML root in the form's `xmlns`, no example UUID shared with another form, and no two schema names equal within 63 bytes
- `bin/test-security-policy` — check `SECURITY.md` has every required section and `/.well-known/security.txt` (RFC 9116) is complete, unexpired and agrees with it; per [`spec/security-policy/`](spec/security-policy/)
- `bin/mutation-test-engines [--jobs N] [--survivors] [--check-baseline|--update-baseline] [--all|<slug>…]` — mutation-test each HTML scoring engine against its `personas.json`: one small source change at a time (comparison, boolean and arithmetic operators, `true`/`false`, integer literals), expecting `bin/test-personas` to fail; a mutant that survives marks behavior no persona pins. `--check-baseline` is a ratchet against `etc/mutation-baseline.tsv` (no form may score lower; the fleet is at 58.5%); run nightly in CI
- `bin/mutation-test-axum [--list] <slug>…` — `cargo mutants` over an Axum crate with the shared `etc/cargo-mutants.toml`; needs the scratch Postgres; slow, maintainer-run
- `bin/benchmark-engines [--budget MS] [--tsv] [--max-us N] [--all|<slug>…]` — microbenchmark every scoring engine's grader over its persona states (µs per grade)
- `bin/benchmark-gates [--runs N] [--markdown] [--max-total SECONDS]` — time the cheap fleet-wide drift gates; the numbers behind `BENCHMARKS.md`
- `bin/make-ci-minimum-supported-rust-version [<slug>…]` — check and test the Axum crates on the MSRV (N-2) and N-1 (`make ci-minimum-supported-rust-version`); slow across all 383, so name slugs for a subset
- `bin/test-benchmarks [<slug>…]` — `make test-benchmarks`: `bin/benchmark-engines` plus `cargo bench` (criterion) in every crate with `benches/`
- `bin/test-coverage [<slug>…]` — `make test-coverage`: `cargo llvm-cov` per crate via `etc/llvm-cov.sh`, on the Postgres in PGHOST/PGPORT
- `bin/test-tutorials` — fast doc-rot check for `docs/tutorials/`: extracts every fenced ` ```sh ` block, scans it for `bin/...` and `forms/...` path tokens, and asserts each still exists. Static reference check only — starts no servers, runs no tutorial commands
- `bin/create-form <slug>` — scaffold a new form directory
- `bin/update` — run the `update / upgrade / fix / harmonize / audit / test` Claude Code prompt against the repo
- `bin/generate-forms-tsv.py [--check]` — generate `forms.tsv`, the case-conversion lookup table read by `bin/forms-as-kebab-case` and friends
- `bin/generate-tools-doc.py [--check]` — generate `docs/tools.md` from every `bin/` tool's self-documenting header

### SQL

- `bin/migrate-sql-filenames.py` — one-shot migration of each form's `sql/` to the canonical `NN_create_table_<name>.sql` layout
- `bin/sql/generate-sql-comments.py` — append missing `COMMENT ON TABLE` / `COMMENT ON COLUMN` to numbered SQL migrations
- `bin/sql/generate-sql-combined.py` — combine each form's numbered SQL migrations into `schema.sql`
- `bin/browser-storage-namespace [--check] [--all|<slug>…]` — rewrite every front-end `'<prefix>.<name>.vN'` storage key to start with the form's own slug, per [`spec/form-namespacing/`](spec/form-namespacing/); the forms share one origin on the public site, so a copied key (e.g. another form's `.theme.v1`) changes that other form's settings. Family hand-off keys shared on purpose (`pre-operative-assessment.*`, `neurodiversity-adjustment.*`) are left alone
- `bin/sql-schema-namespace [--check] [--all|<slug>…]` — put each form's `sql/` objects in its own Postgres schema, named for the form, per [`spec/form-namespacing/`](spec/form-namespacing/): writes `sql/00_create_schema.sql` and qualifies every reference to the form's tables, functions and domains; generators accept the qualifier, so derived artefacts don't change

### Axum back-end refactor

Mechanical fleet-wide maintenance tools for `back-end-with-axum/` crates
(background-queue/observability config, migration defaults/nullability, UUID primary keys,
`deny.toml`, `#![forbid(unsafe_code)]`, scaffold-bug fixups, the axa
1.0.1 migration, MSRV, connection-pool sizing, `GET /api/openapi.yaml`,
camelCase JSON, the axa 0.6 and RFC 9457 move, the rate limit and development-only
seed, the CHECK constraints, axa 0.7 and cursor paging, axa 0.8 through 0.12, the `sql/` columns) are catalogued in
[`AGENTS/back-end-with-axum.md`](AGENTS/back-end-with-axum.md) §Fleet-wide
maintenance tools, to keep this file under the repo's own 40KB target.
Each has a `--check` CI drift detector, listed in the Verify block below.

### Generators (SQL → derived representations)

- `bin/xml-representations/generate-xml-representations.py` — generate XML and DTD per SQL table entity
- `bin/fhir-r5/generate-fhir-r5-representations.py` — generate FHIR HL7 R5 JSON per SQL entity
- `bin/protobuf/generate-protobuf-representations.py` — generate Protocol Buffers `.proto` schemas per SQL entity
- `bin/openapi/generate-openapi-representations.py` — generate OpenAPI 3.1 `.yaml` specifications per SQL entity
- `bin/openapi/generate-openapi-combined.py [--check] [<slug>…]` — merge a form's per-entity OpenAPI files, and any hand-written `openapi/hand/routes.yaml`, into the `openapi/combined/openapi.yaml` each crate serves: only the paths and methods the crate declares, at the paths it serves, with camelCase properties as sent; `--check` is the CI drift detector and also fails on a route served but not documented, or documented but not served
- `bin/back-end-with-axum/generate-back-end-with-axum-setup.py [--check] [<slug>…]` — emit each form's `cargo run -- generate scaffold --api` setup script; `--check` is the CI drift detector
- `bin/back-end-with-axum/generate-rust-docs.py <crate>…` — insert rustdoc (crate `//!`, module headers, `///` on every `pub` item) so each Axum crate compiles under `#![deny(missing_docs)]`; idempotent
- `bin/back-end-with-axum/generate-axum-agents.py [--check|--stale|--list-stale|<slug>…]` — regenerate a form's `back-end-with-axum/AGENTS.md` to describe the crate as it actually is (relational per-table Axum JSON API, RESTful scaffold controller per domain table); replaces docs still describing the obsolete single-`assessments`-table-with-JSONB design. `--check` fails CI on drift and `--list-stale` lists affected crates
- `bin/generate-changelog-and-examples.py [--check] [<slug>…]` — scaffold per-form `CHANGELOG.md` and `examples/` (filled-form JSON fixture + FHIR R5 Bundle); `--check` is the CI drift detector
- `bin/generate-persona-fhir-bundles.py [--check] [--all|<slug>…]` — generate one FHIR R5 `Bundle` per `examples/personas.json` entry into `examples/personas-fhir/`, built from that persona's actual filled `state` and computed `expected` grade (richer than `generate-changelog-and-examples.py`'s generic, type-defaulted `examples/fhir-bundle.json`, which carries the same placeholder values for every reader). Scoped to the `*-test-result` family, whose `sql/` all share one shape (`patient` + `clinician` + a single main `<slug>_result` table + a `_grade`/`_grade_rule`/`_grade_flag` triad); defaults to that whole family with no arguments. `--check` is the CI drift detector
- `bin/generate-persona-dashboard-samples.py [--check] [--all|<slug>…]` — regenerate each `*-test-result` form's clinician-dashboard sample rows (`front-end-with-html/js/data.js` + the parallel `front-end-with-svelte/src/lib/data/sample-reports.ts`) from `examples/personas.json`, one row per persona, so the dashboard's offline sample data and the persona oracle can never disagree. Field order is read from each form's own `ReportRow` TypeScript interface (a few forms interleave a domain-specific field, e.g. `dexa-bone-density-test-result`'s `lowestTScore`/`whoClassification`, rather than appending it); the synthetic `id` reuses each form's own existing prefix (no fleet-wide naming rule). `--check` is the CI drift detector

### Lily Design System (HTML and Svelte front-ends)

Mechanical, fleet-wide Lily maintenance tools (`bin/es-modules-refactor`,
`bin/lily-html-refactor`, `bin/lily-sync`, `bin/html-theme-locale-select-refactor`,
`bin/lily-svelte-refactor`, `bin/lily-svelte-sync`, `bin/svelte-lily-pnpm-migrate`,
`bin/svelte-lily-picker-defaults`, the export/import and restore-banner rollouts,
the superseded one-shots, and the rest) are catalogued in
[`AGENTS/lily-tools.md`](AGENTS/lily-tools.md), to keep this file under the
repo's own 40KB target. Each has a `--check` CI drift detector, listed in the
Verify block below; `docs/tools.md` has every tool's generated header.

### Svelte on the public site

- `bin/svelte-site-static [--check] [--no-lock] [--all|<slug>…]` — make every `front-end-with-svelte/` build statically for formexamples.github.io, which serves it at `/<slug>/`, per [`spec/monorepo-github-pages/`](spec/monorepo-github-pages/) "Forms on the site": `vite.config.ts` picks `@sveltejs/adapter-static` (assets under `/_app/<slug>/`, a `<slug>/200.html` fallback) when `VITE_FORM_EXAMPLES_SITE=1`, `src/routes/<slug>/+layout.ts` prerenders in that mode, `src/app.html` gets the `__spa` path-restore script, and the report's `report/pdf/+server.ts` becomes a browser-side `src/lib/report/pdf-client.ts`. `formexamples.github.io/scripts/build-forms.mjs` builds and assembles them; `--check` is the CI drift detector

- `bin/svelte-lily-data-grid [--check] [--no-lock] [--all|<slug>…]` — keep every Svelte dashboard current on `@lilydesignsystem/svelte-data-grid`: `messages=` rather than `labels=`, version 0.12 or later, the grid's CSS in `src/app.css`, and the lockfile; `--check` is the CI drift detector

### Svelte lint and format

- `bin/svelte-lint-format-refactor [--setup|--format|--check] [--all|<slug>…]` — add and enforce ESLint + Prettier in every `front-end-with-svelte/`: copies the templates in `etc/svelte-lint-format/` (`eslint.config.js`, `.prettierrc`, `.prettierignore`), adds the dev dependencies and `lint` / `lint:fix` / `format` / `format:check` scripts (`--setup`), runs `prettier --write` + `eslint --fix` and lists what is left to hand-fix (`--format`). `--check` is the static CI drift detector; CI runs `pnpm run lint && pnpm run format:check` per front-end. `static/themes/` is Prettier-ignored (vendored, must stay byte-identical)

### Specs

- `bin/generate-llms-txt.py [--check] [<slug>…]` — generate per-form `llms.txt` (llmstxt.org format, derived from `index.md`); `--check` is the CI drift detector
- `bin/oxford-spelling-sweep [--check] [--dry-run]` — sweep hand-authored Markdown prose from British `-ise`/`-isation` to Oxford `-ize`/`-ization` per [`spec/oxford-spelling/oxford-spelling.md`](spec/oxford-spelling/oxford-spelling.md), protecting code, links, italics, and proper-noun phrases; `--check` is the CI drift detector
- `bin/generate-spec.py [--check] [--force] [<slug>…]` — scaffold per-form `spec/index.md` (living domain spec, never overwritten unless `--force <slug>`); `--check` verifies every form has a non-empty spec + README symlink
- `bin/generate-form-skills.py [--check] [<slug>…]` — generate `<slug>-skill` and `<slug>-maintainer-skill` under `forms/<slug>/skills/` from each form's `index.md`, `AGENTS.md`, and actual directories; `--check` is the CI drift detector
- `bin/sync-form-tasks-checkboxes [--check] [--all|<slug>…]` — check off stale per-form `tasks.md`/`plan.md` items when every backtick-quoted path on the line exists as a non-empty file or directory; leaves prose-only and command items open
- `bin/node-current-version-set [--check] [--dry-run]` — apply [`spec/node-current-version/`](spec/node-current-version/) repo-wide (`engines.node`, `.npmrc` `engine-strict=true`, `pnpm-workspace.yaml` `engineStrict: true`, CI `node-version:`); `--check` is the CI drift detector
- `bin/make-github-pages [--dry-run]` (delegate of `make github-pages`) — per [`spec/monorepo-github-pages/`](spec/monorepo-github-pages/), export `formexamples.github.io/` via `git subtree push --prefix=formexamples.github.io github-pages main` to the sibling read-only Pages repo (adds the remote if missing); `--dry-run` splits without pushing

## Form index

See [`forms/AGENTS.md`](forms/AGENTS.md) for the alphabetical index of every
form project.

## Form directory structure

Each form lives in `forms/<slug>/` with a consistent layout (the scaffolding
is created by `bin/create-form`):

```
forms/<slug>/
  index.md                                         # Form description and scoring details
  README.md -> index.md                            # Symlink for GitHub rendering
  AGENTS.md                                        # Agent instructions for this form
  spec/                                            # Living spec directory (index.md) for spec-driven development
  plan.md                                          # Implementation plan and status
  tasks.md                                         # Task tracking
  CHANGELOG.md                                     # Keep-a-Changelog 1.1.0 + SemVer per form
  doc/                                             # Clinical/regulatory reference documentation
  examples/                                        # Filled-form JSON fixtures + FHIR R5 Bundle samples
  sql/                                             # PostgreSQL Liquibase migrations (source of truth)
  xml/                                             # XML + DTD per SQL table entity (generated)
  fhir/r5/                                         # FHIR HL7 R5 JSON per SQL entity (generated)
  protobuf/                                        # Protocol Buffers .proto schemas per SQL entity (generated)
  openapi/                                         # OpenAPI 3.1 .yaml specifications per SQL entity (generated)
  front-end-with-html/                             # Questionnaire + dashboard (HTML + Lily Design System; index.html + dashboard.html)
  front-end-with-svelte/                           # Questionnaire + dashboard (SvelteKit + Lily); routes nested under src/routes/<form-kebab-case>/ (served at /<slug>/)
  back-end-with-axum/                              # Back-end Rust JSON API (axum + axa + sqlx; no Tera/HTMX/Alpine/CSS); crate source under src/<form_snake_case>/
  back-end-with-axum-setup                         # Scaffold generator (executable shell script of `cargo run -- generate scaffold --api` calls; generated)
```

## Standard workflow for a new form

1. `bin/create-form <slug>` — scaffold the directory.
2. Fill in `forms/<slug>/index.md`, `spec/index.md`, `AGENTS.md`, `plan.md`,
   `tasks.md` with the design spec.
3. Author SQL migrations in `forms/<slug>/sql/`.
4. Regenerate derived representations:
   - `python3 bin/xml-representations/generate-xml-representations.py`
   - `python3 bin/fhir-r5/generate-fhir-r5-representations.py`
   - `python3 bin/protobuf/generate-protobuf-representations.py`
   - `python3 bin/openapi/generate-openapi-representations.py`
   - `python3 bin/back-end-with-axum/generate-back-end-with-axum-setup.py`
   - `python3 bin/generate-changelog-and-examples.py` (CHANGELOG + examples/)
5. Build the front-ends (form and dashboard, each in HTML and SvelteKit).
6. Build the back-end Rust JSON API implementation.
7. Run `bin/lily-html-refactor --check --all` to confirm no Lily contract drift.
8. `bin/test-form <slug>` — validate structure.
9. Update `forms/<slug>/tasks.md` with the work done.

## User interface

**IMPORTANT:** the form must be one continuous single-page wizard. No
multi-page forms.

## Technology stacks

See the per-stack agent docs:

- [Front-end with HTML / Lily Design System headless](forms/AGENTS-front-end-html.md)
- [Front-end with SvelteKit / Lily Design System Svelte headless](forms/AGENTS-front-end-svelte.md)
- [Back-end with Rust / axum / Axum (JSON API)](AGENTS/back-end-with-axum.md)
- [Lily Design System fleet-wide tools](AGENTS/lily-tools.md)
- [Back-end scaffold generator (setup script)](AGENTS/back-end-with-axum-setup.md)
- [SQL migrations](AGENTS/sql.md)
- [XML representations](AGENTS/xml-representations.md)
- [FHIR HL7 R5 representations](AGENTS/fhir-r5.md)
- [Protocol Buffers representations](AGENTS/protobuf.md)
- [OpenAPI representations](AGENTS/openapi.md)

## Conventions

- Empty string `''` for unanswered text and enum fields; `null` for unanswered numeric, date, and time fields.
- A person's name in two parts is `given_name` and `family_name`, never first and last name ([`spec/person-names/`](spec/person-names/)).
- camelCase property names in TypeScript and front-end Rust serde; snake_case in SQL and Rust internals.
- Step components named `StepNName.svelte` (1-indexed; no spaces, ampersands, or parentheses in filename).
- UI components in `src/lib/components/ui/`.
- `serde(rename_all = "camelCase")` on Rust structs shared with the front-end.
- UUIDv4 primary keys via `gen_random_uuid()`.
- Timestamps on every table: `created_at`, `updated_at`, `deleted_at`.
- Import and export via JSON, XML, CSV (Comma-Separated Values), and TSV (Tab-Separated Values).
- Generated artefacts are never hand-edited (XML, FHIR, protobuf, OpenAPI, Axum setup script).

## Compliance

- [MDCG 2019-11 Rev.1 — EU MDR/IVDR Software Classification](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en)
- [UK Medical Devices Regulations 2002](https://www.legislation.gov.uk/uksi/2002/618/contents)
- [ISO/IEC/IEEE 26514:2022 — Design and development of information for users](https://www.iso.org/standard/77451.html)
- [UK MHRA — Software and AI as a medical device](https://www.gov.uk/government/publications/software-and-artificial-intelligence-ai-as-a-medical-device/software-and-artificial-intelligence-ai-as-a-medical-device)

## Verify

```sh
bin/test                              # validates every form's structure
bin/test-sql-apply                    # SQL apply gate: every form's migrations on a fresh scratch DB
bin/test-form-namespacing             # every layer namespaced by slug: SQL schema, API paths, OpenAPI tags, Svelte routes, XML xmlns, per-form example ids
bin/browser-storage-namespace --check --all # every localStorage/sessionStorage key starts with its form's slug (family hand-off keys excepted)
bin/sql-schema-namespace --check --all # every form's sql/ objects in its own schema, per spec/form-namespacing/
bin/es-modules-refactor --check --all # ES-modules front-end drift detector
bin/lily-html-refactor --check --all  # Lily HTML contract drift detector
bin/lily-sync --check                 # Lily HTML spec-snapshot drift detector
bin/lily-svelte-refactor --check --all # Lily Svelte contract drift detector
bin/lily-svelte-sync --check          # Lily Svelte spec-snapshot drift detector
bin/svelte-locale-select-refactor --check      # Svelte LocaleSelect drift detector
bin/html-theme-locale-select-refactor --check  # HTML theme/locale-select drift detector (also re-syncs theme CSS)
bin/svelte-theme-css-sync --check              # Svelte theme CSS re-sync drift detector
bin/svelte-pnpm-workspace-fix --check --all    # Svelte pnpm-workspace.yaml packages-field + esbuild-allow drift detector
bin/svelte-lint-format-refactor --check --all # Svelte ESLint + Prettier config/scripts/dev-dependency drift detector
bin/svelte-vitest-app-env-alias-fix --check --all # Svelte vitest.config.ts $app/environment -> $app/env alias-key drift detector
bin/svelte-kit-3-theme-url-fix.py --check      # Svelte sv-migrate themesUrl-fix drift detector (one-shot)
bin/svelte-autosave-restore-fix --check        # Svelte autosave-restore bug fix + restore-banner drift detector
# bin/svelte-date-time-picker-vendor --check   # one-shot, superseded by svelte-lily-picker-defaults — vendored copy deleted fleet-wide as unneeded; do not run as a CI gate
bin/html-date-time-picker-vendor --check       # HTML date-time-picker vendor drift detector (vendor-only, unwired)
bin/page-header-layout-refactor --check        # HTML page-header title-left/controls-right drift detector
bin/form-export-import-refactor --check        # HTML wizard-level export/import rollout drift detector (269/360 forms)
bin/form-restore-banner-refactor --check       # HTML wizard restore-banner rollout drift detector (269/269 migrated forms)
bin/generate-export-samples --check            # per-form export-sample.csv/.tsv drift detector (265/360 forms; slow — drives a real browser)
bin/verify-personas                            # personas.json vs real wizard submit/render (slow)
bin/verify-blank-submit                        # blank-state submit never crashes
bin/html-error-message-contrast-fix --check    # HTML semantic-colour (danger/success/warning/info/muted) WCAG AA contrast drift detector
bin/svelte-lily-pnpm-migrate --check --all    # Svelte Lily vendoring -> real pnpm dependency drift detector (headless primitives + picker-bar consolidation)
bin/svelte-lily-scope-rename --check --all    # Svelte Lily unscoped -> @lilydesignsystem npm-scope rename drift detector
bin/svelte-lily-picker-defaults --check --all # Svelte Lily default theme-order/text-size-scale + DateTimePicker-retirement drift detector
# bin/svelte-lily-picker-bar-0-6 --check --all # one-shot, superseded by svelte-lily-picker-bar-0-7 — expects ^0.6.0; do not run as a CI gate
# bin/svelte-lily-picker-bar-0-7 --check --all # one-shot, superseded by svelte-lily-headless-0-11 — expects headless ^0.10.0; do not run as a CI gate (picker-bar ^0.7.0 is still current)
bin/svelte-lily-data-grid --check --all # every Svelte dashboard current on the Lily DataGrid
bin/svelte-site-static --check --all  # every Svelte front-end builds statically for formexamples.github.io (/<slug>/, browser-built PDF)
bin/svelte-lily-headless-0-11 --check --all # Svelte Lily svelte-headless ^0.11.0 or later: package.json, release-age exclusion, pnpm-lock.yaml
bin/svelte-lily-theme-picker-0-4 --check --all # Svelte Lily theme-picker ^0.4.0 or later: override, release-age exclusion, "Follow this device" option, no cookie
bin/svelte-lily-headless-0-19 --check --all # Svelte forms use Lily's Field (headless 0.19): no local ui/Field.svelte, aria-describedby on described controls, field-* classes styled
bin/svelte-lily-picker-bar-0-12 --check --all # Svelte theme labels: only THEME_LABELS overrides, so picker-bar 0.12 names its themes
bin/svelte-lily-picker-bar-0-13 --check --all # Svelte PickerBar takes messages=, not labels=; picker-bar 0.13 and theme-picker 0.7 or later
bin/svelte-lily-components --check --all # no local copy of a component svelte-headless exports; every Lily TextAreaInput grows with its text
bin/svelte-lily-record-editor --check --all # lists of records use RecordList and Lily's record editor
bin/svelte-semantic-text-contrast --check --all # Svelte errors, successes and hints in colours that can be read
bin/svelte-form-progress --check --all # Svelte progress bar and step list show what is answered, never hard-coded full
bin/svelte-typescript-7 --check --all # Svelte front-ends type-check with TypeScript 7.1, per spec/typescript-7/
bin/browser-color-scheme-refactor --check --all # HTML + Svelte theme follows the browser's light/dark setting when none is saved (spec.md §5)
bin/html-helpers-picker-rename --check        # HTML text-size-chooser/share-chooser -> *-picker rename drift detector (supersedes html-helpers-chooser-rename / html-text-size-select-refactor / html-share-button-refactor, below)
# bin/svelte-helpers-picker-rename --check     # one-shot, superseded by svelte-lily-pnpm-migrate — the vendored copies it renamed are gone fleet-wide; always reports "nothing to do"; do not run as a CI gate
# bin/svelte-helpers-chooser-rename --check    # one-shot, superseded by svelte-helpers-picker-rename — always false-positives post-rename; do not run as a CI gate
# bin/html-helpers-chooser-rename --check      # one-shot, superseded by html-helpers-picker-rename — always false-positives post-rename; do not run as a CI gate
# bin/html-text-size-select-refactor --check   # one-shot, superseded — always false-positives post-rename; do not run as a CI gate
# bin/svelte-text-size-select-refactor --check # one-shot, superseded — always false-positives post-rename; do not run as a CI gate
# bin/html-share-button-refactor --check       # one-shot, superseded — always false-positives post-rename; do not run as a CI gate
# bin/svelte-share-button-refactor --check     # one-shot, superseded — always false-positives post-rename; do not run as a CI gate
# bin/lily-svelte-theme-locale-select-refactor --check # one-shot, superseded — app.css marker check uses pre-rename class names; do not run as a CI gate
bin/generate-llms-txt.py --check      # Per-form llms.txt drift detector
bin/oxford-spelling-sweep --check     # British -ise/-isation -> Oxford -ize/-ization prose drift detector
bin/generate-spec.py --check          # Per-form spec/ presence check (specs are hand-maintained)
bin/generate-form-skills.py --check   # Per-form skills/ (end-user + maintainer Claude Code Skills) drift detector
bin/node-current-version-set --check  # spec/node-current-version/ drift detector (engines.node, engine-strict, engineStrict, CI node-version)
bin/generate-changelog-and-examples.py --check # CHANGELOG + examples/ drift detector
bin/generate-persona-fhir-bundles.py --check   # per-persona FHIR R5 Bundle drift detector (*-test-result family)
bin/generate-persona-dashboard-samples.py --check # per-persona dashboard sample-row drift detector (*-test-result family)
bin/back-end-with-axum/generate-back-end-with-axum-setup.py --check # Axum setup-script drift detector
bin/back-end-with-axum/generate-axum-agents.py --check # Back-end AGENTS.md staleness check
bin/generate-axum-deny-config.py --check # Axum deny.toml drift detector
bin/axum-forbid-unsafe --check --all # Axum #![forbid(unsafe_code)] crate-root drift detector
bin/generate-api-transcripts --check   # per-form api-create.http drift detector (336/360; slow, real server)
bin/axum-axa-upgrade --check --all # axa 0.6 + RFC 9457 problem details drift detector
bin/axum-axa-adopt --check --all   # per-client rate limit, development-only seed, Page::respond on every list
bin/axum-axa-0-7 --check --all     # axa 0.7, offset_pagination name, Cargo.lock
bin/axum-axa-0-8 --check --all     # axa 0.8 or later, and axa-cursor-pagination 0.1.1, in Cargo.toml and Cargo.lock
bin/axum-axa-0-9 --check --all     # axa 0.9 or later, in Cargo.toml and Cargo.lock
bin/axum-axa-0-10 --check --all    # axa 0.10 or later, and axa-test, in Cargo.toml, tests and Cargo.lock
bin/axum-axa-0-11 --check --all    # axa 0.11 or later: /_health/ready and DB_URL in tests and crate CI
bin/axum-axa-0-12 --check --all    # axa 0.12 or later, the postgres-sqlx feature and axa::postgres_sqlx, axa-test 0.3, in Cargo.toml, src and Cargo.lock
bin/axum-axa-0-13 --check --all    # axa 0.13 or later, and axa-test 0.4, in Cargo.toml and Cargo.lock
bin/axum-axa-0-14 --check --all    # axa 0.14 or later, and axa-test 0.5, in Cargo.toml and Cargo.lock
# bin/axum-axa-0-16 --check --all   # one-shot, superseded by axum-axa-0-19 — expects axa 0.16; do not run as a CI gate
# bin/axum-axa-0-19 --check --all   # one-shot, superseded by axum-axa-0-20 — expects axa 0.19; do not run as a CI gate
# bin/axum-axa-0-20 --check --all   # one-shot, superseded by axum-axa-0-26 — expects axa 0.20; do not run as a CI gate
bin/axum-axa-0-26 --check --all    # axa 0.26 (post-quantum-cryptography), axa-test 0.17, sqlx tls-rustls-aws-lc-rs: no ring, per spec/post-quantum-cryptography/
bin/axum-axa-0-31 --check --all    # axa 0.31 or later, and axa-test 0.22, in Cargo.toml and Cargo.lock
bin/test-crypto-inventory          # every crypto crate in an Axum Cargo.lock is in docs/post-quantum-cryptography.md's inventory
bin/test-pq-tls --offline          # TLS 1.3 X25519MLKEM768 key-share verification (live Postgres 19 in CI)
bin/axum-chrono-to-jiff --check --all # no chrono in any crate; jiff + jiff-sqlx in Cargo.toml, the prelude aliases and Cargo.lock
bin/axum-cursor-pagination --check --all # every list pages by signed cursor, with no total
bin/axum-check-constraints --check --all # sql/ CHECK constraints migrated into every crate, plus build.rs
bin/axum-sql-constraints --check --all # every crate's CHECKs, lengths, NOT NULLs and defaults end up as sql/ says
bin/axum-api-namespace --check --all  # every domain route under /api/<slug>/, per spec/form-namespacing/
bin/axum-request-validation --check --all # Params derive Validate from column types; add/update answer 422 naming the field
bin/axum-fixture-checks --check --all    # fixtures and test rows satisfy those CHECKs (needs Postgres, named by PGPORT)
bin/axum-entity-routes --check --all # every SQL table reachable over HTTP
bin/axum-sql-columns --check --all   # every sql/ column in its crate, under its sql/ name
bin/sql-grade-provisional-columns --check --all # provisional + missing_items on all 367 SQL grade tables
bin/axum-patch-merge --check --all   # RFC 7396 JSON Merge Patch across all Axum controllers
bin/axum-crud-tests --check --all    # generated seeded CRUD request tests across 376 crates
bin/axum-soft-delete --check --all # DELETE marks and cascades; reads and updates skip deleted rows
bin/axum-safe-writes --check --all # PATCH cannot undo a concurrent write, NUL is 422, no new records on deleted parents
bin/axum-tests-main --check --all    # one integration-test binary per crate: tests/main.rs, autotests = false
bin/axum-msrv-set --msrv 1.99 --check --all # Rust MSRV (rust-version) drift detector, per spec/rust-msrv-n-minus-2/
bin/axum-mutants-profile --check --all # every crate has the [profile.mutants] cargo-mutants builds with, and the lighter [profile.dev]
bin/generate-forms-tsv.py --check     # forms.tsv drift detector
bin/generate-tools-doc.py --check     # docs/tools.md drift detector
bin/openapi/generate-openapi-combined.py --check # per-form combined openapi.yaml drift + served-route coverage
bin/test-examples-conformance         # example fixtures vs sql/ schema conformance
# bin/mutation-test-engines --check-baseline  # nightly in CI (slow, ~10 min): no form's mutation score may fall
bin/test-security-policy              # SECURITY.md sections + unexpired security.txt
bin/test-tutorials                    # docs/tutorials/ reference only existing tools/paths
bin/test-engines                      # HTML scoring engines load and run headless
bin/test-axum-routes                  # every Axum crate exposes its domain HTTP API
bin/test-client-api-paths             # every connected dashboard client hits a documented OpenAPI path
bin/test-clinical-promotion --check   # per-form clinical promotion metadata and 40-char SHA check
bin/svelte-demo-in-memory --check --all # public-demo Svelte stores stay in memory only
bin/test-vendored-uniformity          # vendored theme catalogues byte-identical fleet-wide
bin/test-personas                     # personas.json vs each form's actual scoring engine
bin/test-persona-options              # personas answer only what the Svelte form offers (etc/persona-options-baseline.tsv may only shrink)
bin/test-reference-cases              # both engines match hand-worked cases from each published method
bin/test-unread-answers               # every answer is read by an engine, or listed as not scored
bin/test-engine-parity                # HTML and Svelte engines give the same results
bin/test-engine-properties            # property-based invariants across all 380 scored forms
bin/test-engine-coverage --check-baseline # no engine's persona coverage falls (380/380 at >=99%)
bin/given-family-names --check --all  # given_name and family_name in every layer
bin/test-blank-assessment             # a blank form gives no reassuring result
bin/test-flag-priority                # every flag priority is one the form's SQL accepts
bin/test-engine-sql-values            # the form's SQL can store every result the engines return
bin/clinical-use-notice --check --all # every page and PDF says it is not for clinical use
bin/form-number-range-guard --check --all # both front ends refuse a number outside its min/max
bin/test-e2e --html                   # Playwright smoke + axe-core a11y sweep (HTML)
```

Per-crate (each `forms/<slug>/back-end-with-axum/`, run in CI as part of the sharded Rust job):

```sh
cargo deny --all-features check       # supply-chain policy: advisories, licenses, bans, sources
```
