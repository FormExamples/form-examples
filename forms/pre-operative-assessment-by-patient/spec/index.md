# Pre-operative Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `pre-operative-assessment-by-patient`

## 1. Purpose

Pre-operative assessment system that collects patient health data via a structured
questionnaire, computes an ASA (American Society of Anesthesiologists) Physical Status
Classification grade, and identifies safety-critical issues for anaesthetic planning.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: ASA Physical Status Classification (PSC)
- **Range**: I-VI
- **Categories**:
  - ASA I: Normal, healthy patient
  - ASA II: Patient with mild systemic disease
  - ASA III: Patient with severe systemic disease
  - ASA IV: Patient with severe, incapacitating systemic disease
  - ASA V: Moribund patient not expected to survive without the operation
  - ASA VI: Brain-dead patient for organ donation

### Incomplete assessments

Implements [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/). An
unanswered question is not a normal answer.

- **Scored questions**: every question an ASA rule reads. A detail question (blood
  pressure control, NYHA class, asthma frequency, COPD severity, kidney disease stage,
  cirrhosis, Child-Pugh class, diabetes control, epilepsy control) counts only when its
  condition is present. The list is `SCORED_ITEMS` in `completeness.ts`.
- **Withheld**: while a scored question is unanswered, ASA I is not shown. `asaGrade` is
  `null` and the page says "Incomplete".
- **Provisional**: a higher grade is shown as "At least ASA …" (`provisional`). A
  condition with no detail sets the least grade it can have: ASA II, or ASA III for
  cirrhosis.
- `missingItems` lists the unanswered questions; `FLAG-INCOMPLETE-001` (medium) names them.

### Heart attack timing

ASA grades a myocardial infarction within 3 months as IV and an older one as III. A
"recent heart attack" with no week count counts as within 3 months (CV-004); one 12 or
more weeks ago fires CV-011 (ASA III).

### Clot, infection and capacity flags

Both engines raise `FLAG-VTE-001` (high: personal clot history), `FLAG-VTE-002` (medium:
family clot history, when there is no personal one), `FLAG-COGNITIVE-001` (high: dementia,
for capacity to consent) and `FLAG-INFECTION-001` (medium: MRSA or MSSA). See
[`doc/risk-factors-and-flagged-issues.md`](../doc/risk-factors-and-flagged-issues.md).

### Published source for the reference persona

American Society of Anesthesiologists, _Statement on ASA Physical Status Classification
System_ (amended 13 December 2020): current smoker, obesity (30 < BMI < 40) and
well-controlled diabetes or hypertension are ASA II.
<https://www.asahq.org/standards-and-practice-parameters/statement-on-asa-physical-status-classification-system>

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (11 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form pre-operative-assessment-by-patient` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check pre-operative-assessment-by-patient` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `pre-operative-assessment-by-patient.front-end-with-html.v1` (HTML)
  - `pre-operative-assessment-by-patient.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form pre-operative-assessment-by-patient
```
