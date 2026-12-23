# Hormone Replacement Therapy Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `hormone-replacement-therapy-assessment`

## 1. Purpose

HRT eligibility and symptom assessment using the MRS (Menopause Rating Scale) covering vasomotor, bone, cardiovascular, and breast health.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: MRS (Menopause Rating Scale), 11 items scored 0-4
- **Range**: 0-44, from three subscales: somatic 0-16, psychological 0-16, urogenital 0-12
- **Categories** (Heinemann et al. 2004, table 6): 0-4 no/minimal, 5-8 mild, 9-16 moderate,
  17-44 severe
- **HRT risk classification**: Favourable, Acceptable, Cautious or Contraindicated. This is
  the form's own rule for contraindications and caution factors, not a published instrument

Source of the bands: Heinemann K, et al. *The Menopause Rating Scale (MRS) scale: a
methodological review.* Health Qual Life Outcomes 2004;2:45, table 6
(<https://www.ncbi.nlm.nih.gov/pmc/articles/PMC516787/>). Some secondary sources start the
severe band at 16; the paper starts it at 17.

HRT risk classification:

- **Contraindicated**: breast cancer history, undiagnosed vaginal bleeding, active
  cardiovascular disease, pregnancy, or active liver disease.
- **Caution factors**: VTE history, BRCA positive, family history of breast cancer, family
  history of ovarian cancer, more than 10 years after menopause, QRISK above 10%. Two or more
  give Cautious; one gives Acceptable.
- **Favourable**: none of these.

**Unanswered questions** follow [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md):

- The MRS total and a subscale are `null` while one of their items is unanswered. The report
  shows the sum so far as "At least n/44".
- No/Minimal is withheld (`''`, shown as "Incomplete"). Mild and Moderate show as "At least".
  Severe is final.
- Favourable is withheld until every contraindication and caution question is answered.
  Acceptable and Cautious show as "At least" while an answer could still raise them.
- `FLAG-INCOMPLETE-001` lists the unanswered items and questions. Safety flags do not wait.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (15 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form hormone-replacement-therapy-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check hormone-replacement-therapy-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `hormone-replacement-therapy-assessment.front-end-with-html.v1` (HTML)
  - `hormone-replacement-therapy-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form hormone-replacement-therapy-assessment
```
