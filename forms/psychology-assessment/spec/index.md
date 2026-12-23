# Psychology Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `psychology-assessment`

## 1. Purpose

General psychological screening assessment that collects self-reported data
on depression, anxiety, and stress symptoms using the **DASS-21** instrument,
computes severity categories per subscale, and flags safety-critical items
(e.g. suicidal ideation) for clinician review.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Depression Anxiety Stress Scales — 21-item (DASS-21)
- **Subscales**: Depression, Anxiety, Stress (7 items each)
- **Item scale**: 0 (did not apply) – 3 (applied very much or most of the time)
- **Raw range per subscale**: 0–21 (doubled to align with DASS-42 norms)
- **Severity categories**:
  - Normal
  - Mild
  - Moderate
  - Severe
  - Extremely Severe

Severity cut-offs, on the doubled score (Lovibond and Lovibond 1995, checked against a
[published summary](https://www.labvanced.com/content/research/en/questionnaires-and-scales/dass-21-scoring-and-interpretation)):

| Severity | Depression | Anxiety | Stress |
| --- | --- | --- | --- |
| Normal | 0–9 | 0–7 | 0–14 |
| Mild | 10–13 | 8–9 | 15–18 |
| Moderate | 14–20 | 10–14 | 19–25 |
| Severe | 21–27 | 15–19 | 26–33 |
| Extremely severe | 28+ | 20+ | 34+ |

Reference case: depression items 1, 1, 1, 1, 1, 1, 1 sum to 7; doubled, 14: Moderate.

### Unanswered questions

Each subscale needs all seven of its items (see
[`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)). Secondary
sources disagree on whether one missing item may be replaced by the mean of the others, and
the authors' own guidance could not be checked, so no missing item is estimated.

- While an item is missing, "Normal" is withheld: `severity` is `''`, shown as
  "Incomplete", and `raw` and `scaled` are `null`.
- A higher severity already reached has `provisional: true`, shown as "At least …", with
  the points so far. "Extremely severe" is final.
- `FLAG-INCOMPLETE-001` (medium) names the unanswered items by subscale and number.
- `FLAG-INCOMPLETE-002` (medium) names unanswered risk-screen questions: suicidal
  ideation, self-harm and harm to others. DASS-21 has no suicide item.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (6 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

**Outputs.** A grading object emitted by the engine: scoring result (per the instrument named in §3), `firedRules[]`, `additionalFlags[]`, and a clinical / administrative report. Rendered as HTML in the browser, exported as PDF via the SvelteKit endpoint, and convertible to FHIR R5 Bundle, XML, JSON, CSV, or TSV.

## 5. Artefacts

Required artefacts and their current status:

| Subdirectory | Role |
| --- | --- |
| `sql` | source of truth |
| `xml` | generated |
| `fhir` | generated |
| `protobuf` | generated |
| `openapi` | generated |
| `front-end-with-html` | HTML + Lily (wizard + dashboard) — not implemented |
| `front-end-with-svelte` | SvelteKit (wizard + dashboard) — not implemented |
| `back-end-with-axum` | Rust + Axum JSON API |
| `back-end-with-axum-setup` | generated scaffold script |

Generated artefacts (XML, FHIR R5, Protocol Buffers, OpenAPI, Axum setup script) are never hand-edited; re-run the generators in [`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 6. Acceptance criteria

- `bin/test-form psychology-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check psychology-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `psychology-assessment.front-end-with-html.v1` (HTML)
  - `psychology-assessment.front-end-with-svelte.v1` (SvelteKit)

## 7. Compliance

Inherits the monorepo compliance baseline: MDCG 2019-11 Rev.1 (EU MDR), UK Medical Devices Regulations 2002, ISO/IEC/IEEE 26514:2022, UK MHRA Software and AI as a Medical Device. Form-specific classification (e.g. Class IIa where output drives clinical decisions) is recorded in [`index.md`](../index.md) and [`AGENTS.md`](../AGENTS.md) where it differs from the baseline.

## 8. References

- [`index.md`](../index.md) — form description and scoring details
- [`AGENTS.md`](../AGENTS.md) — agent instructions
- [`plan.md`](../plan.md) — implementation roadmap
- [`tasks.md`](../tasks.md) — task tracking
- [`/spec.md`](../../../spec.md) — system-level specification
- [`/AGENTS.md`](../../../AGENTS.md) — cross-cutting agent instructions
- [`../AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md) — Lily HTML contract
- [`../AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md) — Lily Svelte contract

## 9. Verify

```sh
bin/test-form psychology-assessment
```
