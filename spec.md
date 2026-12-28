# Specification — Medical Forms monorepo

This file is the **living, comprehensive specification** of the medical-forms
monorepo. It exists to make the project amenable to **spec-driven
development**: the spec is read before code is written, and code is changed
*because* the spec changed — not the other way around.

This file is the top-level system spec. Each form's domain spec lives in
[`forms/<slug>/spec/index.md`](forms/AGENTS.md); together they form the contract
that the implementation must satisfy.

## 1. Purpose

A monorepo of single-page, step-by-step medical questionnaires. Each form:

- collects structured clinical or administrative data,
- applies a deterministic scoring or grading engine,
- emits a report (HTML preview, PDF download, FHIR R5 Bundle, XML),
- generates safety-critical flags from rule-firing,
- carries compliance attestations for medical-device classification.

The monorepo exists to show that *one* shared design — schema, validation
pattern, accessibility contract, scoring engine layout — works across more
than a hundred distinct clinical domains.

## 2. Scope

In scope:

- Per-form schema (SQL migrations as the source of truth for data shape).
- Generated representations (XML, FHIR R5 JSON, Protocol Buffers, OpenAPI).
- Two front-end stacks per form (questionnaire + dashboard, each in HTML and SvelteKit).
- One Rust back-end JSON API implementation per form (axum + axa + sqlx).
- Cross-cutting documentation, agent instructions, and verification.

Out of scope (today):

- Hosted deployment, infrastructure, authentication, multi-tenancy.
- A unified backend serving every form (each crate is independent).
- Internationalization beyond English + Welsh (planned in `plan.md`).

## 3. Architecture

### 3.1 Source-of-truth layering

```
forms/<slug>/index.md           (human-readable design)
        │
        ▼
forms/<slug>/spec/index.md      (machine + human spec; the contract)
        │
        ▼
forms/<slug>/sql/               (source of truth for DATA SHAPE)
        │                       Generates ↓
        ├──► xml/                         (XML + DTD)
        ├──► fhir/r5/                     (FHIR HL7 R5 JSON)
        ├──► protobuf/                    (.proto schemas)
        └──► openapi/                     (OpenAPI 3.1 .yaml)
```

```
forms/<slug>/spec/index.md      (source of truth for BEHAVIOUR)
        │
        ├──► front-end-with-html/             (HTML wizard + dashboard, one dir)
        ├──► front-end-with-svelte/           (SvelteKit app; /<plural>/ list + /<plural>/[id] form)
        └──► back-end-with-axum/              (Rust JSON API back-end)
```

**Rule:** generated artefacts are never hand-edited. Hand-edits to
`xml/`, `fhir/r5/`, `protobuf/`, or `openapi/` will be
overwritten by the next regenerator run; the test of correctness is
regeneration idempotency.

### 3.2 Cross-layer contracts

| From            | To              | Contract                                                  |
| --------------- | --------------- | --------------------------------------------------------- |
| SQL `snake_case`| TypeScript      | `serde(rename_all = "camelCase")` at the Rust boundary    |
| SQL `snake_case`| Rust struct     | `serde(rename_all = "camelCase")` for front-end interop   |
| Spec algorithm  | Engine `*.ts`   | One small file per concern (`types`, `*-rules`, `*-grader`) |
| Spec algorithm  | Engine `*.rs`   | Same shape; same rule IDs; same flag IDs                  |
| Engine output   | Report          | `firedRules[]` + `additionalFlags[]` rendered server-side |

### 3.3 Empty-value sentinels

- Unanswered text fields: empty string `''`.
- Unanswered numeric fields: `null` (`NULL` in SQL).
- Unanswered enum fields: empty string `''` (the `CHECK (x IN ('', …))` list
  includes the empty sentinel).
- Unanswered date / time fields: `null`.

These sentinels exist so that the front-end can submit an in-progress
draft without violating `NOT NULL` constraints or triggering grader
divergence.

### 3.4 Clinical triage convention

Clinical settings across this monorepo use the standard **5-level Emergency
Severity Index (ESI)** triage model as the reference framework for acuity /
urgency banding, from ESI Level 1 (most urgent — immediate, life-threatening)
to ESI Level 5 (least urgent — non-urgent). A form's own urgency, severity, or
triage taxonomy (e.g. ASA Physical Status, `routine`/`urgent`/`critical-alert`
follow-up bands, RED/YELLOW/GREEN triage categories) is not required to be
renamed to ESI's five levels — each stays in the vocabulary its own clinical
instrument or guideline uses — but when a form needs a generic emergency-care
triage model, or when comparing acuity across forms, ESI is the fleet's
canonical reference point. Per-form `spec/index.md` records how that form's
own bands map onto ESI where the mapping is not self-evident.

## 4. Per-form artefacts (the contract a slug satisfies)

| Path                                            | Owner               | Generated? |
| ----------------------------------------------- | ------------------- | ---------- |
| `index.md`                                      | author              | no         |
| `README.md` → `index.md`                        | author (symlink)    | no         |
| `AGENTS.md`                                     | author              | no         |
| `CLAUDE.md`                                     | author              | no         |
| `spec/index.md`                                 | author              | no (scaffolded once by `bin/generate-spec.py`) |
| `plan.md`                                       | author              | no         |
| `tasks.md`                                      | author              | no         |
| `CHANGELOG.md`                                  | author (scaffolded by `bin/generate-changelog-and-examples.py`) | partial |
| `doc/`                                          | author              | no         |
| `examples/`                                     | author (scaffolded by `bin/generate-changelog-and-examples.py`) | partial |
| `sql/`                                          | author              | no (source of truth) |
| `xml/`                                          | `bin/xml-representations/generate-xml-representations.py` | **yes** |
| `fhir/r5/`                                      | `bin/fhir-r5/generate-fhir-r5-representations.py` | **yes** |
| `protobuf/`                                     | `bin/protobuf/generate-protobuf-representations.py` | **yes** |
| `openapi/`                                      | `bin/openapi/generate-openapi-representations.py` | **yes** |
| `front-end-with-html/`                          | author + `bin/lily-html-refactor` for mechanical class swaps | partial |
| `front-end-with-svelte/`                        | author              | no         |
| `back-end-with-axum/`                           | author              | no         |
| `back-end-with-axum-setup`                      | `bin/back-end-with-axum/generate-back-end-with-axum-setup.py` | **yes** |

`bin/test-form <slug>` asserts every required path exists and is non-empty.

Every form is fully namespaced by its slug. Its SQL objects live in the
Postgres schema `<slug_snake_case>`, its Axum API routes start with
`/api/<slug>/`, and its Svelte routes with `/<slug>/`. See
[`spec/form-namespacing/`](spec/form-namespacing/) for the rules and the
fleet's current conformance.

## 5. Front-end UX contract

- **Single-page wizard.** No multi-page forms. The whole questionnaire lives
  on one URL; the user moves through steps with in-page navigation.
- **Fully scrollable page.** No fixed or sticky header or footer — the page
  header, page footer, and wizard chrome scroll with the content so the entire
  form is reachable by scrolling. `.page-header` / `.page-footer` are
  statically positioned in every `front-end-with-html/` and
  `front-end-with-svelte/`.
- **Light and dark follow the browser.** The UI uses the browser's light/dark
  setting (`prefers-color-scheme`), in every `front-end-with-html/` and
  `front-end-with-svelte/`.
- **Lily Design System HTML headless** is the class vocabulary for every
  `front-end-*-with-html/` directory. See
  [`forms/AGENTS-front-end-html.md`](forms/AGENTS-front-end-html.md) for the
  contract (classes, ARIA, validation pattern, accessibility commitments).
- **Lily Design System Svelte headless** is the component contract for every
  `front-end-*-with-svelte/` directory. Each form's `src/lib/components/ui/`
  mirrors the Lily Svelte API and emits the same class vocabulary. See
  [`forms/AGENTS-front-end-svelte.md`](forms/AGENTS-front-end-svelte.md).
- **Tailwind CSS 4** is the styling layer that attaches to the Lily class
  names in SvelteKit projects; dashboards use the **Lily DataGrid**
  (`@lilydesignsystem/svelte-data-grid`), styled by the Lily themes.
- **LocalStorage autosave.** Drafts persist under a form-specific
  namespaced key. Svelte stores with multiple records include
  the record ID in the key. On load, start from fresh defaults for the
  selected record. Apply its seed or saved answers according to the form's
  precedence rules. Preserve bound section identities while replacing arrays.
  Reset and record changes must remove fields absent from the incoming
  record, including retired fields. Only announce a restore for a readable
  draft object. Preserve malformed data until explicit discard, warn the
  user when autosave is paused and resume saving on reset or a valid load.
- **Validation.** Submit-time validation populates a top-of-form
  `.error-summary` and per-field `.error-message` siblings. `aria-invalid`
  and `aria-describedby` wire the inputs to their errors. Focus moves to
  the error summary on validation failure.
- **Report.** The report is rendered into a `<section class="panel"
  role="region" aria-live="polite">` placeholder. Svelte forms that provide
  PDF downloads build them in the browser with pdfmake.
- **Dashboard data.** A dashboard without a matching row API must identify
  its samples explicitly before rendering them. A connected dashboard must
  distinguish an empty list from failure. Never present sample rows as live.

## 6. Back-end contract

- One Rust crate per form under `back-end-with-axum/`.
- `serde(rename_all = "camelCase")` on every struct shared with the
  front-end.
- **JSON API only.** No HTML rendering, no Tera templates, no HTMX, no
  Alpine.js, no static assets, no Lily Design System. Use each form's
  `openapi/combined/openapi.yaml` for its resource names and operations.
- **Every SQL table is reachable over HTTP**, through its own `/api/<slug>/<plural>` routes
  or a hand-written aggregate.
- **`DELETE` is a soft delete.** It sets `deleted_at` on the row and along its
  `ON DELETE CASCADE` keys. Reads and updates skip marked rows, `deleted_at` is in no
  request or response body, and uniqueness covers live rows only.
- Database name pattern: `<slug_snake>_development`, `<slug_snake>_test`,
  `<slug_snake>_production`. Connection string for production lives in
  `DB_URL`.
- `Cargo.lock` is tracked in git (binary crate); see
  [`spec/cargo-lock-tracking.md`](spec/cargo-lock-tracking.md).

## 7. Compliance

Every form attests to:

- **[MDCG 2019-11 Rev.1](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en)** — EU MDR/IVDR software classification.
- **[UK Medical Devices Regulations 2002](https://www.legislation.gov.uk/uksi/2002/618/contents)**.
- **[ISO/IEC/IEEE 26514:2022](https://www.iso.org/standard/77451.html)** — Design and development of information for users.
- **[UK MHRA Software and AI as a Medical Device](https://www.gov.uk/government/publications/software-and-artificial-intelligence-ai-as-a-medical-device/software-and-artificial-intelligence-ai-as-a-medical-device)**.

Where a form's output drives clinical decisions (e.g. ASA grading), the
classification is escalated; per-form `index.md` and `spec/index.md` record the
declared classification.

## 8. Versioning and the Lily pin

Lily Design System is consumed as a **spec** (contract), not a runtime
library, in both HTML and Svelte flavours.

- **Lily HTML headless.** Pinned upstream commit hash:
  [`forms/lily-version.md`](forms/lily-version.md). Component HTML
  snapshots: `forms/lily-spec/` (refreshed via `bin/lily-sync`). CI
  drift detector: `bin/lily-html-refactor --check --all`.
- **Lily Svelte headless.** Pinned upstream commit hash:
  [`forms/lily-svelte-version.md`](forms/lily-svelte-version.md).
  Component source snapshots: `forms/lily-svelte-spec/` (refreshed via
  `bin/lily-svelte-sync`). Drift detector: `bin/lily-svelte-sync --check`.

Both libraries share one class vocabulary (`text-input`, `radio-group`,
`button`, `field`, `fieldset`, `step-list`, …) so a single Tailwind/CSS
stylesheet can serve both stacks.

## 9. Verification

Report pages and their downloads must use a grade computed from the same
record and answers they display, including after history navigation.
Wizards with a cached grade clear it when reopened for editing. A report
can instead recompute its grade from the current answers. When a grade is
absent, return to the draft and require a new submission.
Inline reports must also clear stale results on edits to submitted answers
and changes in repeated rows, even if a subsequent submission fails.
On the first edit, discard both the cached result and the rendered report,
including its print controls, without depending on successful draft storage.
Restore the form's submission prompt. A successful resubmission replaces it
with the new result. Continuously computed summaries can update in place.
Check the first edit in the HTML browser suite.
Browser tests check the multiplicity of repeated answers on reload, inspect
saved records and verify submitted values and grades in representative reports.
Verify visible results against pinned persona expectations and require
explicit expected validation refusals. Check both dashboard export formats
against the table and fail generation errors for eligible forms. Run the
import round-trip and restore-banner suites. Reject invalid explicit test
selections and worker counts. Report completed work, fail missing baseline
measurements and propagate structural errors. Require a real domain route
for each crate in the form inventory. Keep worker output bounded.
Structural and tutorial checks must fail when temporary file creation or
input extraction fails. A tutorial run must check at least one real path.
CI and the local tool checks must fail if the Axum documentation scan
fails or detects stale text. A failed or empty form inventory must also
fail the local count check.

System-level acceptance (see [`AGENTS.md`](AGENTS.md) `## Verify` for the
authoritative, up-to-date gate list):

```sh
bin/test                              # validates every form's structure
bin/test-sql-apply                    # SQL apply gate: every form's migrations on a fresh scratch DB
bin/es-modules-refactor --check --all # ES-modules front-end drift detector
bin/lily-html-refactor --check --all  # Lily HTML contract drift detector
bin/lily-sync --check                 # Lily HTML spec-snapshot drift detector
bin/lily-svelte-refactor --check --all # Lily Svelte contract drift detector
bin/lily-svelte-sync --check          # Lily Svelte spec-snapshot drift detector
bin/svelte-locale-select-refactor --check      # Svelte LocaleSelect drift detector
bin/html-theme-locale-select-refactor --check  # HTML theme/locale-select drift detector
bin/page-header-layout-refactor --check        # HTML page-header title-left/controls-right drift detector
bin/html-helpers-picker-rename --check        # HTML text-size-chooser/share-chooser -> *-picker rename drift detector
bin/generate-llms-txt.py --check      # per-form llms.txt drift detector
bin/generate-spec.py --check          # per-form spec/ presence check (specs are hand-maintained)
bin/generate-changelog-and-examples.py --check # CHANGELOG + examples/ drift detector
bin/back-end-with-axum/generate-back-end-with-axum-setup.py --check # Axum setup-script drift detector
bin/back-end-with-axum/generate-axum-agents.py --check # back-end AGENTS.md staleness check
bin/generate-axum-deny-config.py --check # Axum deny.toml drift detector
bin/generate-forms-tsv.py --check     # forms.tsv drift detector
bin/generate-tools-doc.py --check     # docs/tools.md drift detector
bin/openapi/generate-openapi-combined.py --check # per-form combined openapi.yaml drift detector
bin/test-examples-conformance         # example fixtures vs sql/ schema conformance
bin/test-tutorials                    # docs/tutorials/ reference only existing tools/paths
bin/test-engines                      # HTML scoring engines load and run headless
bin/test-axum-routes                  # every Axum crate exposes its domain HTTP API
bin/test-vendored-uniformity          # vendored themes + Svelte helpers byte-identical fleet-wide
bin/test-personas                     # personas.json vs each form's actual scoring engine
bin/test-e2e --html                   # Playwright smoke + axe-core a11y sweep (HTML)
```

Per-form acceptance:

```sh
bin/test-form <slug>
```

Per-stack acceptance (run from each form's stack directory):

```sh
pnpm install && pnpm check && pnpm test    # SvelteKit
cargo build && cargo test && cargo clippy  # Axum/Rust
```

The generated tools reference reads Python docstrings, shell comments and
the leading block comment in Node executables. Extract the headers without
running any tool.

## 10. Spec-driven development workflow

Keep independent refactors, dependency upgrades and scoring changes in
separate commits. Isolate regenerated output where practical. Persistent
state changes need pre-change fixtures, negative tests, and a rollback
procedure covering both saved drafts and serialized files.

1. **Update `spec.md`** (this file, or `forms/<slug>/spec/index.md`) to declare
   the new behaviour, contract change, or constraint.
2. **Update `forms/<slug>/sql/`** if data shape changes.
3. **Regenerate** the derived artefacts (XML, FHIR, protobuf, OpenAPI):

   ```sh
   python3 bin/xml-representations/generate-xml-representations.py
   python3 bin/fhir-r5/generate-fhir-r5-representations.py
   python3 bin/protobuf/generate-protobuf-representations.py
   python3 bin/openapi/generate-openapi-representations.py
   ```

4. **Update front-ends and backend** to satisfy the new spec.
5. **Regenerate `CHANGELOG.md` and `examples/`** with
   `bin/generate-changelog-and-examples.py <slug>` and `llms.txt` with
   `bin/generate-llms-txt.py <slug>`.
6. **Update `forms/<slug>/tasks.md`** to reflect the work done.
7. **Verify** with `bin/test-form <slug>` and `bin/test`.

## 11. Where to look next

- Guides (architecture, data model, generator pipeline, scoring engines,
  Lily, back end, verification, i18n, tools reference) and tutorials:
  [`docs/index.md`](docs/index.md), [`docs/tutorials/`](docs/tutorials).
- Per-stack documentation: [`AGENTS/`](AGENTS/) (one `.md` per stack).
- Lily Design System HTML contract: [`forms/AGENTS-front-end-html.md`](forms/AGENTS-front-end-html.md).
- Lily Design System Svelte contract: [`forms/AGENTS-front-end-svelte.md`](forms/AGENTS-front-end-svelte.md).
- Lily upstream pins:
  [`forms/lily-version.md`](forms/lily-version.md) (HTML),
  [`forms/lily-svelte-version.md`](forms/lily-svelte-version.md) (Svelte).
- Per-form list: [`forms/AGENTS.md`](forms/AGENTS.md).
- Cross-form Lily refactor plan + tasks: [`forms/plan.md`](forms/plan.md), [`forms/tasks.md`](forms/tasks.md).
- Repo plan: [`plan.md`](plan.md). Repo tasks: [`tasks.md`](tasks.md).
