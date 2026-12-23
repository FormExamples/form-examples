# Sports Medicine Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `sports-medicine-assessment`

## 1. Purpose

Pre-participation physical evaluation (PPE) for athletes and sportspeople, aligned with the AAP/AAFP/ACSM/AMSSM/AOSSM/AOASM Pre-Participation Physical Evaluation (5th ed.) monograph, to clear participation, identify risk, and plan follow-up.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Pre-Participation Physical Evaluation (5th ed.)
- **Range**: Cleared / Cleared with Conditions / Not Cleared Pending Further Evaluation / Not Cleared for Sport
- **Categories**:
  - Cleared: No concerns; full participation
  - Cleared with Conditions: Participation permitted with named restrictions or accommodations
  - Not Cleared Pending Further Evaluation: Temporary hold pending investigation (e.g. abnormal cardiac finding)
  - Not Cleared for Sport: Significant condition contraindicating participation in chosen sport
- The rules and their grades are this form's own reading of the PPE history and examination
  questions; the monograph leaves the clearance decision to the clinician.

### Unanswered questions

"Cleared" needs an answer to every question a rule reads (see
[`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)), including sex,
contact level, both blood pressure values and the total number of concussions. The RED-S
questions are needed only when they apply, and protective eyewear only for a monocular
athlete in a high-contact sport.

- While one is missing, "Cleared" is withheld: `clearance` is `''`, shown as "Incomplete".
- "Cleared with Conditions" and "Not Cleared Pending Further Evaluation" have
  `provisional: true`, shown as "At best: …"; "Not Cleared for Sport" is final.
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

- `bin/test-form sports-medicine-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check sports-medicine-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `sports-medicine-assessment.front-end-with-html.v1` (HTML)
  - `sports-medicine-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form sports-medicine-assessment
```
