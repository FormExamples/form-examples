# Nutrition Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `nutrition-assessment`

## 1. Purpose

Nutritional status evaluation using the Malnutrition Universal Screening Tool (MUST) with comprehensive dietary, swallowing, gastrointestinal, and nutritional support assessment.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Malnutrition Universal Screening Tool (MUST)
- **Steps**:
  - Step 1: BMI score (0 = >20, 1 = 18.5-20, 2 = <18.5)
  - Step 2: Unplanned weight loss in past 3-6 months (0 = <5%, 1 = 5-10%, 2 = >10%)
  - Step 3: Acute disease effect score (0 = none, 2 = acutely ill with no nutritional intake >5 days)
- **Total score**: 0 = low risk, 1 = medium risk, >=2 = high risk
- **Severity levels**: low (well-nourished), moderate (at risk), high (malnourished), critical (severe malnutrition with complications). This form's own addition to MUST

Source: BAPEN, *Malnutrition Universal Screening Tool* and its Explanatory Booklet
(<https://www.bapen.org.uk/screening-and-must/must>). A BMI of exactly 20 scores 1.

The BMI and weight-loss categories follow the measurements as they are typed or corrected,
until the clinician chooses a different category.

While a MUST step is unanswered:

- `mustScore` is `null`; `partialScore` holds the points so far.
- Low risk is withheld (`''`, shown "Incomplete"). Medium is shown as "At least …"
  (`provisional`). High risk is final.
- The severity is withheld with a low risk; moderate and high are shown as "At least …"
  (`severityProvisional`), because the acute disease step can make it critical.
- `FLAG-INCOMPLETE-001` (medium) names the missing steps. Other flags do not wait.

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

- `bin/test-form nutrition-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check nutrition-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `nutrition-assessment.front-end-with-html.v1` (HTML)
  - `nutrition-assessment.front-end-with-svelte.v1` (SvelteKit)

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

Exercise MUST omissions, severity escalation and flag boundaries
in `examples/engine-checks.cjs` on both engines. Keep these assertions
independent of the generated persona expectations.

```sh
bin/test-personas nutrition-assessment
bin/test-engine-parity nutrition-assessment
bin/test-form nutrition-assessment
```
