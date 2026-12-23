# Framingham Risk Score for Hard Coronary Heart Disease — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `framingham-risk-score-for-hard-coronary-heart-disease`

## 1. Purpose

Estimates 10-year risk of heart attack (myocardial infarction or coronary death) in patients aged 30-79 years with no history of CHD or diabetes, using the ATP III (NCEP 2002) Framingham equation for hard coronary heart disease.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Framingham Hard CHD Risk Score
- **Range**: 0-100% (10-year probability)
- **Categories**: <10% = Low, 10-19.9% = Intermediate, >=20% = High
- **Method**: the ATP III equation, with the coefficients in
  [`doc/scoring-equations.md`](../doc/scoring-equations.md). Blood pressure treatment
  adds one constant to the sum, and only when systolic pressure is above 120 mmHg. It
  does not change the coefficient of systolic pressure.
- **Rounding**: the percentage is rounded to one decimal place, and the category is read
  from the rounded value.
- **Reference case**: man, 55, non-smoker, total cholesterol 213 mg/dL, HDL 50 mg/dL,
  systolic 140 mmHg on treatment: 9.9%, low.

### Incomplete assessments

Per [`/spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md). The
scored items are age, sex, total cholesterol, HDL cholesterol, systolic blood pressure,
blood pressure treatment and smoking status. None of them has a default value.

- While one is unanswered, `tenYearRiskPercent` is `null` and `missingItems` names it.
- The engine finds the lowest risk the unanswered items still allow, within the limits of
  the ATP III calculator (age 30-79, total cholesterol 130-320 mg/dL, HDL 20-100 mg/dL,
  systolic 90-200 mmHg). If that is below 10%, `riskCategory` is `''`, shown as
  "Incomplete". Otherwise the category is shown with `provisional: true`, as "At least …".
- `FLAG-INCOMPLETE-001` (medium) names the unanswered items.
- FRS-006 (10-19.9%) does not fire while the category is provisional. FRS-018 (normal
  blood pressure without treatment) needs treatment answered "no".

### Eligibility

Age outside 30-79, prior CHD and diabetes each raise a high-priority flag that the
calculator does not apply. The percentage is still shown beside the flag.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (9 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

**Outputs.** A grading object emitted by the engine: `riskCategory`, `provisional`, `tenYearRiskPercent`, `missingItems[]`, `firedRules[]`, `additionalFlags[]`, and a clinical / administrative report. Rendered as HTML in the browser, exported as PDF via the SvelteKit endpoint, and convertible to FHIR R5 Bundle, XML, JSON, CSV, or TSV.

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

- `bin/test-form framingham-risk-score-for-hard-coronary-heart-disease` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check framingham-risk-score-for-hard-coronary-heart-disease` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `framingham-risk-score-for-hard-coronary-heart-disease.front-end-with-html.v1` (HTML)
  - `framingham-risk-score-for-hard-coronary-heart-disease.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form framingham-risk-score-for-hard-coronary-heart-disease
```
