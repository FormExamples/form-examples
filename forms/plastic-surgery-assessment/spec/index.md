# Plastic Surgery Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `plastic-surgery-assessment`

## 1. Purpose

Plastic surgery assessment evaluating reconstructive and aesthetic surgery candidates using ASA Physical Status Classification (I-V), wound classification, and surgical complexity scoring.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: ASA Physical Status Classification + Wound Classification + Surgical Complexity Scoring
- **Range**: ASA I-V, Wound Class I-IV, Complexity 1-4
- **Categories**:
  - ASA I: Normal healthy patient
  - ASA II: Patient with mild systemic disease
  - ASA III: Patient with severe systemic disease
  - ASA IV: Patient with severe systemic disease that is a constant threat to life
  - ASA V: Moribund patient not expected to survive without the operation
  - Wound Class I (Clean): Uninfected operative wound
  - Wound Class II (Clean-Contaminated): Operative wound with controlled contamination
  - Wound Class III (Contaminated): Open, fresh accidental wounds
  - Wound Class IV (Dirty): Old traumatic wounds with clinical infection
- **Risk levels**: low (minor procedure, ASA I-II), moderate (intermediate procedure, controlled comorbidities), high (major reconstruction, ASA III), critical (emergency reconstruction, ASA IV-V, significant tissue loss)

The overall risk is this form's own summary (the worst grade of any rule), not a
published score. ASA, wound and complexity class are the surgeon's own selections.

### Unanswered questions

"Low" needs an answer to every question that can raise the risk (see
[`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)): the ASA,
wound and complexity classes, age, BMI, referral type and urgency, comorbidities,
impairment, tissue loss, pain, anaesthetic history, smoking, alcohol, the psychological
questions and VTE risk. Diabetes control, the percentage of tissue loss and the wound
findings are needed only when diabetes, tissue loss or an open wound is recorded.

- While one is missing, "Low" is withheld: `overallRisk` is `''`, shown as "Incomplete".
- "Moderate" and "High" have `provisional: true`, shown as "At least …"; "Critical" is
  final.
- `FLAG-INCOMPLETE-001` (medium) names the unanswered questions.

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

- `bin/test-form plastic-surgery-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check plastic-surgery-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `plastic-surgery-assessment.front-end-with-html.v1` (HTML)
  - `plastic-surgery-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form plastic-surgery-assessment
```
