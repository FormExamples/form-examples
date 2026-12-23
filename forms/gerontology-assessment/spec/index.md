# Gerontology Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `gerontology-assessment`

## 1. Purpose

Elderly patient assessment using the Clinical Frailty Scale (CFS) with functional, cognitive, mobility, nutrition, and polypharmacy evaluation.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: CFS (Clinical Frailty Scale), version 2.0, judged and recorded by the clinician. The form does not work the score out from other answers
- **Range**: 1-9
- **Categories**: 1 = Very fit, 2 = Fit, 3 = Managing well, 4 = Living with very mild frailty, 5 = Mild frailty, 6 = Moderate frailty, 7 = Severe frailty, 8 = Very severe frailty, 9 = Terminally ill

Rules:

- The score is `functionalAssessment.clinicalFrailtyScale` (`'1'` to `'9'`). Falls, cognition,
  nutrition, medicines, comorbidities, mood, continence, skin and age never change it. They
  raise flags.
- When it is blank, the result is `null` and shows as "Incomplete", never CFS 1.
  `FLAG-INCOMPLETE-001` says so. Other flags do not wait. See
  [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md).
- `FLAG-CFS-001` asks for a check when the score is lower than the published description that
  fits the recorded activities: help with housework, money or medicines is CFS 5 or higher;
  help with personal care is CFS 6 or higher; complete dependence for personal care is CFS 7
  or higher. It never changes the score.
- The published CFS classification tree is not implemented.

Source: Rockwood K, et al. *A global clinical measure of fitness and frailty in elderly
people.* CMAJ 2005;173(5):489-495; CFS version 2.0, Dalhousie University,
<https://www.dal.ca/sites/gmr/our-tools/clinical-frailty-scale.html>. The scale is for people
aged 65 and over.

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

- `bin/test-form gerontology-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check gerontology-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `gerontology-assessment.front-end-with-html.v1` (HTML)
  - `gerontology-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form gerontology-assessment
```
