# Semaglutide Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `semaglutide-assessment`

## 1. Purpose

GLP-1 receptor agonist eligibility screening for semaglutide therapy, evaluating absolute/relative contraindications, metabolic profile, and treatment planning.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Eligibility Status
- **Range**: Categorical
- **Categories**: Eligible, Conditional, Ineligible
- Any absolute contraindication gives Ineligible; otherwise any relative one gives
  Conditional; otherwise Eligible. The category is this form's own screen, not a published
  instrument, and is stricter than the product information in places (for example, past
  pancreatitis is a caution there and absolute here).
- **Weight management**: BMI 30 or more, or BMI 27 to under 30 with at least one
  weight-related comorbidity
  ([Wegovy product monograph](https://www.novonordisk.ca/content/dam/nncorp/ca/en/products/wegovy/product-monograph/wegovy-en-pm-10-december-2025.pdf)).
  Under 27 fires `BMI-LOW-001`. From 27 to under 30 with no comorbidity recorded fires
  `BMI-LOW-002`; both are relative. The form records cardiovascular disease, and treatment
  for high blood pressure, high lipids or diabetes; sleep apnoea and prediabetes are not
  asked, so the clinician must check them.
- Reference cases: BMI 28.4 with no comorbidity is Conditional; the same with an
  antihypertensive is Eligible.

### Unanswered questions

"Eligible" needs the indication and an answer to every contraindication question (see
[`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)). Pregnancy and
breastfeeding are not needed for men. Height and weight are needed for weight management.

- While one is missing, "Eligible" is withheld: `eligibilityStatus` is `''`, shown as
  "Incomplete".
- "Conditional" has `provisional: true`, shown as "At best: …"; "Ineligible" is final.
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

- `bin/test-form semaglutide-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check semaglutide-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `semaglutide-assessment.front-end-with-html.v1` (HTML)
  - `semaglutide-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form semaglutide-assessment
```
