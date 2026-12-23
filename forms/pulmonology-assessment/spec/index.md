# Pulmonology Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `pulmonology-assessment`

## 1. Purpose

Respiratory evaluation using GOLD (Global Initiative for Chronic Obstructive Lung Disease) staging with spirometry, exacerbation history, and functional assessment.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: GOLD grade and GOLD A/B/E group
- **Gate**: post-bronchodilator FEV1/FVC below 0.70. At 0.70 or more there is no GOLD grade
- **Range**: I-IV
- **Categories**: I = Mild (FEV1 >= 80% predicted), II = Moderate (50-79%), III = Severe (30-49%), IV = Very severe (<30%)
- **Group**: E = two or more exacerbations or any admission in the past year; otherwise B = mMRC 2 or more, or CAT 10 or more; A = neither

Rules:

- The form asks for post-bronchodilator values. FEV1/FVC is worked out from the two volumes,
  unrounded, so 0.697 counts as below 0.70.
- Only spirometry sets the grade. Symptoms, exacerbations, oxygen, corticosteroids, smoking,
  exercise tolerance, comorbidities and BMI raise flags and never change it.
- `goldStatus` is `graded`, `not-copd` (ratio 0.70 or more) or `incomplete`. `goldStage` is
  `null` unless graded. The group describes confirmed COPD, so it is `''` without a grade.
- A missing ratio or FEV1 % predicted shows "Incomplete", never GOLD I. Group E is given as soon
  as it is certain; A and B wait for exacerbations, admissions, and CAT or mMRC.
  `missingItems` and `FLAG-INCOMPLETE-001` name what is not answered. Other flags do not wait.
  See [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md).
- FEV1 below 80% predicted with a ratio of 0.70 or more raises `FLAG-SPIRO-002`.

Source: Global Initiative for Chronic Obstructive Lung Disease, *Global Strategy for the
Diagnosis, Management, and Prevention of COPD* (<https://goldcopd.org/2024-gold-report/>);
grade and group tables checked against
<https://gpnotebook.com/pages/respiratory-and-chest-medicine/global-initiative-for-chronic-obstructive-lung-disease-gold-criteria>.
The other flag thresholds are this form's own review triggers.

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

- `bin/test-form pulmonology-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check pulmonology-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `pulmonology-assessment.front-end-with-html.v1` (HTML)
  - `pulmonology-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form pulmonology-assessment
```
