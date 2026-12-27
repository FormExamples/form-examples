# Medical Forms

Medical forms monorepo for structured clinical assessments, patient intake,
cardiovascular risk calculators, administrative healthcare documents, privacy
notices, and staff training checklists. Each project collects data via a
single-page, step-by-step questionnaire, applies a deterministic scoring or grading
engine, and generates a clinical report with flagged issues.

> **Example only. Not for clinical or official use.** Results have not been
> validated. Do not use them to make decisions, and do not enter real patient or
> personal data. See [`spec/clinical-use-notice/`](spec/clinical-use-notice/index.md).

## Contents

- **383** form project directories under `forms/<slug>/`.
- PostgreSQL SQL migrations in Liquibase SQL format (source of truth for data shape).
- XML + DTD representations per SQL entity (generated).
- FHIR HL7 R5 JSON resources per SQL entity (generated).
- Protocol Buffers `.proto` schemas per SQL entity (generated).
- OpenAPI 3.1 `.yaml` specifications per SQL entity (generated).
- Two front-end stacks per form (questionnaire + dashboard, each in HTML and SvelteKit).
- One Rust back-end JSON API implementation per form (axum + axa + sqlx).
- Lily Design System HTML headless contract for every HTML front-end.
- Lily Design System Svelte headless contract for every SvelteKit front-end.

For the full list of form projects, see [`forms/AGENTS.md`](forms/AGENTS.md)
or run `bin/forms-as-kebab-case`.

## Spec-driven development

- [`spec.md`](spec.md) — system spec (this monorepo)
- [`forms/<slug>/spec/index.md`](forms/AGENTS.md) — per-form domain spec

Update the spec before changing code. See `spec.md` §10 for the workflow.

## Documentation

- [`docs/`](docs/index.md) — architecture, data model, generator pipeline,
  scoring engines, Lily, back end, verification, i18n, and the `bin/` tools
  reference.
- [`docs/tutorials/`](docs/tutorials) — hands-on walkthroughs (quickstart,
  building a new form, scoring engines, the generator pipeline, the API, Lily).
- [`arc42/`](arc42/index.md) — the full arc42 architecture document.
- [`INSTALL.md`](INSTALL.md) — run one form locally, three ways.

## Project documents

| Document | What it covers |
| --- | --- |
| [`INSTALL.md`](INSTALL.md) | prerequisites, running a form, and what to change before deploying anything |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | ways to contribute, environment, workflow, verify gates |
| [`GOVERNANCE.md`](GOVERNANCE.md) | who decides what, how decisions are recorded, how to become a maintainer |
| [`MAINTAINERS.md`](MAINTAINERS.md) | the roster, the publishing identities, and the bus factor |
| [`SECURITY.md`](SECURITY.md) | what counts as a vulnerability here, how to report one, response times, publishing and Trusted Publishing policy |
| [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) | expected conduct, and enforcement |
| [`AI_STATEMENT.md`](AI_STATEMENT.md) | how AI tooling is used to build this, what it may and may not do — including the standing, maintainer-granted authority to decide a release is ready and publish a crate — and the limits |
| [`CHANGELOG.md`](CHANGELOG.md) | repository-level change history |
| [`NEWS.md`](NEWS.md) | news, the project fact sheet, and press contact |
| [`COMPARISONS.md`](COMPARISONS.md) | related projects, and when one of them is the better choice |
| [`BENCHMARKS.md`](BENCHMARKS.md) | measured gate timings, page weight, and what is deliberately not measured |
| [`LICENSE.md`](LICENSE.md) | CC BY-SA 4.0 or OGL-UK-3.0, and third-party works included here |
| [`CITATION.cff`](CITATION.cff) | how to cite this work |
| [`CODEOWNERS`](CODEOWNERS) | review ownership per path |

## Form categories

| Category                  | Examples                                                                  |
| ------------------------- | ------------------------------------------------------------------------- |
| Risk scores & calculators | Framingham, QRISK3-based heart health check, PREVENT, SCORE2-Diabetes     |
| Specialty assessments     | Cardiology (NYHA/CCS), Oncology (ECOG), Pulmonology (GOLD), Renal (KDIGO) |
| Symptom scales            | PHQ-9, GAD-7, PCL-5, DLQI, PSQI, ESAS-r, SNOT-22, DHI                     |
| Pre-op / peri-op          | Pre-operative assessment (ASA), Anesthesiology, Post-operative report     |
| Safety & safeguarding     | Fall risk, Casualty card (NEWS2), Medical error report, Consent           |
| Administrative            | Patient intake, Medical records release, Hospital discharge, Transfer     |
| Donation & eligibility    | Blood donation (JPAC), Organ donation, Bone marrow, Semaglutide           |
| Occupational & workplace  | Workplace safety (HSE), Workplace stress, Workplace climate, Ergonomics   |
| Training & certification  | CPR training, First aid, EMT psychomotor, Medical language speaking       |
| Privacy & legal           | Care privacy notice, Code of conduct notice, Research privacy notice      |
| WHO referral & emergency  | Acute referral, Counter-referral, Prehospital, Emergency unit forms       |
| UK statutory              | DVLA B1/M1/V1, MAT B1 maternity certificate, LPA, fit-note (Med 3)        |

## Repository structure

```
.
├── AGENTS.md                       # Cross-cutting agent instructions
├── AGENTS/                         # Per-stack agent documentation
│   ├── fhir-r5.md
│   ├── front-end-with-sveltekit-tailwind-svar.md
│   ├── back-end-with-axum.md
│   ├── back-end-with-axum-setup.md
│   ├── openapi.md
│   ├── protobuf.md
│   ├── sql.md
│   └── xml-representations.md
├── bin/                            # Tools: generators, refactor, sync, scaffold, test
├── forms/                          # All form projects
│   ├── AGENTS.md                       # Index of all forms
│   ├── AGENTS-front-end-html.md        # Lily Design System HTML contract
│   ├── AGENTS-front-end-svelte.md      # Lily Design System Svelte contract
│   ├── lily-spec/                      # Pinned Lily HTML component snapshots
│   ├── lily-svelte-spec/               # Pinned Lily Svelte component snapshots
│   ├── lily-version.md                 # Pinned Lily HTML upstream commit hash
│   ├── lily-svelte-version.md          # Pinned Lily Svelte upstream commit hash
│   ├── plan.md                         # Lily HTML refactor plan
│   ├── tasks.md                        # Lily HTML refactor tasks
│   └── <slug>/                         # One directory per form (see below)
├── index.md                        # This file
├── README.md -> index.md           # Symlink for GitHub rendering
├── spec.md                         # System spec (spec-driven development)
├── plan.md                         # Development plan / roadmap
└── tasks.md                        # Task tracking
```

## Per-form structure

Each form lives in `forms/<slug>/` with a consistent layout:

```
forms/<slug>/
  index.md                                         # Form description + scoring system
  README.md -> index.md                            # Symlink for GitHub rendering
  AGENTS.md                                        # Agent instructions for this form
  spec/                                             # Living domain spec directory (index.md + README symlink)
  plan.md                                          # Implementation plan and status
  tasks.md                                         # Task tracking
  CHANGELOG.md                                     # Keep-a-Changelog 1.1.0 + SemVer per form
  doc/                                             # Documentation and references
  examples/                                        # Filled-form JSON fixtures + FHIR R5 Bundle samples
  sql/                                  # PostgreSQL Liquibase migrations (source of truth)
  xml/                                              # XML + DTD per SQL entity (generated)
  fhir/r5/                                         # FHIR HL7 R5 JSON per SQL entity (generated)
  protobuf/                                        # Protocol Buffers .proto schemas (generated)
  openapi/                                         # OpenAPI 3.1 .yaml specifications (generated)
  front-end-with-html/                             # Questionnaire + dashboard (HTML + Lily; index.html + dashboard.html)
  front-end-with-svelte/                           # Questionnaire + dashboard (SvelteKit + Lily); RESTful routes
  back-end-with-axum/                              # Back-end Rust JSON API (axum + axa + sqlx)
  back-end-with-axum-setup                         # Scaffold generator (executable script; generated)
```

## Design patterns

### Form

1. Single-page, step-by-step wizard using `StepNavigation` + `ProgressBar` (SvelteKit) or `<progress class="progress">` + `<ol class="step-list">` (HTML / Lily).
2. Pure scoring engine split into small files: `types.ts` → `*-rules.ts` → `*-grader.ts` → `flagged-issues.ts`.
3. Class-based Svelte 5 reactive store (`assessment.svelte.ts`) — no Svelte 3/4 stores.
4. Where provided, `src/lib/report/pdf-client.ts` builds PDFs in the browser with `pdfmake`. Draft keys start with the form slug and often include the record ID. Check the form’s store for the exact key.
5. Vitest unit tests for grading logic.

### Dashboard

- Lily DataGrid with sorting and filters (SvelteKit) or the Lily `.data-table-*` family (HTML).
- Check each dashboard’s data source. Sample dashboards use local fixtures.
- Row list shows computed scores, severities, and safety flags.

### Back-end

- Axum framework with axum routing (default port 5150).
- Seven forms also have a Rust scoring engine. Shared Rust types use `serde(rename_all = "camelCase")`.
- sqlx entities against PostgreSQL 19.
- JSON API only — no HTML rendering, no Tera templates, no HTMX, no Alpine.js, no static assets.
- See each form’s `openapi/combined/openapi.yaml` for its resources under `/api/<slug>/`.

## Technology stacks

See the per-stack agent docs:

- [Front-end with HTML / Lily Design System headless](forms/AGENTS-front-end-html.md)
- [Front-end with SvelteKit / Lily Design System Svelte headless](forms/AGENTS-front-end-svelte.md)
- [Front-end with SvelteKit / Tailwind / SVAR](AGENTS/front-end-with-sveltekit-tailwind-svar.md)
- [Back-end with Rust / axum / Axum (JSON API)](AGENTS/back-end-with-axum.md)
- [Back-end scaffold generator (setup script)](AGENTS/back-end-with-axum-setup.md)
- [SQL migrations](AGENTS/sql.md)
- [XML representations](AGENTS/xml-representations.md)
- [FHIR HL7 R5 representations](AGENTS/fhir-r5.md)
- [Protocol Buffers representations](AGENTS/protobuf.md)
- [OpenAPI representations](AGENTS/openapi.md)

## Tools

- `bin/forms-as-kebab-case` — list all form directory slugs
- `bin/create-form <slug>` — scaffold a new form directory
- `bin/test` — validate structure of all forms
- `bin/test-form <slug>` — validate one form
- `bin/update` — run the update/upgrade/fix/harmonize/audit/test prompt via Claude Code
- `bin/migrate-sql-filenames.py` — canonicalize `sql/` filenames
- `bin/sql/generate-sql-comments.py` — append missing SQL comments
- `bin/sql/generate-sql-combined.py` — combine numbered migrations into `schema.sql`
- `bin/xml-representations/generate-xml-representations.py` — XML + DTD per SQL entity
- `bin/fhir-r5/generate-fhir-r5-representations.py` — FHIR R5 JSON per SQL entity
- `bin/protobuf/generate-protobuf-representations.py` — Protocol Buffers per SQL entity
- `bin/openapi/generate-openapi-representations.py` — OpenAPI 3.1 per SQL entity
- `bin/back-end-with-axum/generate-back-end-with-axum-setup.py` — Axum setup script per form
- `bin/lily-html-refactor` — mechanical Lily HTML class swaps; `--check` is the CI drift detector
- `bin/lily-sync` — snapshot Lily HTML component specs and pin the upstream commit
- `bin/lily-svelte-refactor` — mechanical Lily Svelte class swaps; `--check` is the CI drift detector
- `bin/lily-svelte-sync` — snapshot Lily Svelte component sources and pin the upstream commit
- `bin/es-modules-refactor` — convert HTML front-end JS to native ES modules; `--check` is the CI drift detector
- `bin/generate-axum-deny-config.py` — write each Axum crate's cargo-deny `deny.toml` policy; `--check` is the CI drift detector
- `bin/generate-spec.py` — scaffold per-form `spec/index.md` from `index.md`
- `bin/generate-llms-txt.py` — generate per-form `llms.txt`; `--check` is the CI drift detector
- `bin/generate-changelog-and-examples.py` — scaffold per-form `CHANGELOG.md` + `examples/`; `--check` is the CI drift detector
- `bin/test-sql-apply` — apply every form's SQL migrations on a fresh scratch database
- `bin/test-tools` — smoke-test every Lily-system tool's `--check`/`--counts`/`--help` modes

See [`AGENTS.md`](AGENTS.md) `## Tools` and [`docs/tools.md`](docs/tools.md) for the full reference.

## Compliance

- [MDCG 2019-11 Rev.1 — EU MDR/IVDR Software Classification](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en)
- [UK Medical Devices Regulations 2002](https://www.legislation.gov.uk/uksi/2002/618/contents)
- [ISO/IEC/IEEE 26514:2022 — Design and development of information for users](https://www.iso.org/standard/77451.html)
- [UK MHRA — Software and AI as a medical device](https://www.gov.uk/government/publications/software-and-artificial-intelligence-ai-as-a-medical-device/software-and-artificial-intelligence-ai-as-a-medical-device)

## Install

### Claude Code (optional)

```claudecode
/plugin marketplace add sveltejs/ai-tools
/plugin install svelte
```

### Claude terminal (optional)

```sh
claude mcp add -t stdio -s project svelte -- pnpm dlx @sveltejs/mcp
```

The local default is the `postgres` role with the password `postgres`.

Create role if needed via shell:

```sh
createuser --host=localhost --port=5432 --superuser --pwprompt postgres || :
```

Create role if needed via psql:

```sql
CREATE USER postgres SUPERUSER PASSWORD 'postgres';
```

Create databases via shell (example for `pre-operative-assessment-by-clinician`):

```sh
createdb --host=localhost --port=5432 --username=postgres --owner=postgres pre_operative_assessment_by_clinician_development || :
createdb --host=localhost --port=5432 --username=postgres --owner=postgres pre_operative_assessment_by_clinician_test || :
createdb --host=localhost --port=5432 --username=postgres --owner=postgres pre_operative_assessment_by_clinician_production || :
```

Create databases via psql:

```sql
CREATE DATABASE pre_operative_assessment_by_clinician_development OWNER postgres;
CREATE DATABASE pre_operative_assessment_by_clinician_test OWNER postgres;
CREATE DATABASE pre_operative_assessment_by_clinician_production OWNER postgres;
```

Create languages:

```txt
assets/i18n/en-GB/main.ftl
assets/i18n/en-US/main.ftl
assets/i18n/cy-GB/main.ftl
assets/i18n/de-DE/main.ftl
```

## Verify

See [`AGENTS.md`](AGENTS.md) `## Verify` for the authoritative, up-to-date gate
list. Core gates:

```sh
bin/test                              # validate every form's structure
bin/test-sql-apply                    # SQL apply gate on a fresh scratch DB
bin/es-modules-refactor --check --all # ES-modules front-end drift detector
bin/lily-html-refactor --check --all  # Lily HTML contract drift
bin/lily-sync --check                 # Lily HTML spec-snapshot drift
bin/lily-svelte-refactor --check --all # Lily Svelte contract drift
bin/lily-svelte-sync --check          # Lily Svelte spec-snapshot drift
bin/generate-spec.py --check          # Per-form spec/ presence check
bin/generate-changelog-and-examples.py --check # CHANGELOG + examples/ drift
bin/generate-llms-txt.py --check      # Per-form llms.txt drift
bin/generate-axum-deny-config.py --check # Axum deny.toml drift
bin/test-examples-conformance         # example fixtures vs sql/ schema conformance
bin/test-e2e --html                   # Playwright smoke + axe-core a11y sweep (HTML)
```
