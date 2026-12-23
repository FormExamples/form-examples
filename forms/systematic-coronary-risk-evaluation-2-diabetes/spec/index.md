# SCORE2-Diabetes — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `systematic-coronary-risk-evaluation-2-diabetes`

## 1. Purpose

SCORE2-Diabetes estimates the 10-year risk of fatal and non-fatal cardiovascular disease in people with type 2 diabetes, aged 40-79, who have no cardiovascular disease. It extends SCORE2 with age at diagnosis, HbA1c, and eGFR, and is recalibrated to four European risk regions. Reference: <https://doi.org/10.1093/eurheartj/ehad260>.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: SCORE2-Diabetes (Eur Heart J 2023;44:2544-2556), with the published coefficients
- **Range**: 10-year risk of fatal and non-fatal cardiovascular disease as a percentage (0.0-100.0%)
- **Categories** (ESC 2023 guideline on cardiovascular disease in diabetes; the same at every age):
  - Low: < 5 %
  - Moderate: 5 - < 10 %
  - High: 10 - < 20 %
  - Very high: ≥ 20 %, or established cardiovascular disease, or severe target-organ damage

The equation, its coefficients, the published examples, and the sources are in
[`doc/score2-diabetes-equation.md`](../doc/score2-diabetes-equation.md).

**Inputs of the score.** Date of birth (age), sex, age at diagnosis (or, when that
is blank, age minus the duration of diabetes), HbA1c with its unit, systolic blood
pressure, total cholesterol, HDL cholesterol, eGFR, smoking status (current smoker
or not), and the European risk region. Type of diabetes and the cardiovascular
history decide whether the score applies.

**Very high without a score.** The category is `veryHigh`, with no percentage, for:

- established cardiovascular disease: previous myocardial infarction, stroke, or
  TIA, peripheral arterial disease, or heart failure; or
- severe target-organ damage: eGFR below 45; eGFR 45-59 with albuminuria (urine ACR
  3 mg/mmol or more); urine ACR above 30 mg/mmol; or microvascular disease at three
  sites (albuminuria, retinopathy, and neuropathy).

**Not applicable.** There is no percentage and no category, and `FLAG-RANGE-001`
says why, for diabetes other than type 2, age outside 40-79, or an age at
diagnosis that does not fit the date of birth.

**Incomplete** (per [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)).
An unanswered input is never replaced by a normal value. The percentage is
withheld, and `FLAG-INCOMPLETE-001` names what is missing. The engine works out the
lowest risk the missing inputs still allow: if that is already moderate or more, the
category is shown as provisional ("At least ..."); if it is low, the category is
`''`, shown as "Incomplete". `FLAG-CVD-002` says when the cardiovascular history is
not fully answered.

**Fired rules** (`CVR-001` to `CVR-020`) are clinical findings to review. They do
not set the category.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (9 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form systematic-coronary-risk-evaluation-2-diabetes` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check systematic-coronary-risk-evaluation-2-diabetes` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `systematic-coronary-risk-evaluation-2-diabetes.front-end-with-html.v1` (HTML)
  - `systematic-coronary-risk-evaluation-2-diabetes.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form systematic-coronary-risk-evaluation-2-diabetes
```
