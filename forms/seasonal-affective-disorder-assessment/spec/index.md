# Seasonal Affective Disorder Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `seasonal-affective-disorder-assessment`

## 1. Purpose

Seasonal mood disorder evaluation using SPAQ Global Seasonality Score (GSS) and PHQ-9 depression severity screening with combined severity classification.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instruments**: SPAQ Global Seasonality Score (GSS) + PHQ-9 Depression Severity
- **SPAQ GSS Range**: 0-24
  - 0-7: No SAD
  - 8-10: Subsyndromal SAD
  - 11-24: SAD likely
- **PHQ-9 Range**: 0-27
  - 0-4: Minimal depression
  - 5-9: Mild depression
  - 10-14: Moderate depression
  - 15-19: Moderately severe depression
  - 20-27: Severe depression
- **Combined Severity**:
  - No SAD: GSS 0-7, PHQ-9 0-4
  - Mild: Subsyndromal SAD (GSS 8-10), PHQ-9 5-9
  - Moderate: SAD likely (GSS 11-24), PHQ-9 10-14
  - Severe: SAD likely (GSS 11-24), PHQ-9 15-19
  - Critical: PHQ-9 20-27, PHQ-9 item 9 above 0, or suicidal ideation, suicidal intent, self-harm or a previous attempt
- **Unanswered questions**: per [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md), a blank is never read as 0 or "no".
  - SPAQ: the GSS is `null` until all six items are answered. `spaqMinimumScore` is the points so far.
  - PHQ-9: the published rule lets the mean of the answered items stand in for one or two blanks, so `phq9Score` is then an estimate, rounded to a whole number (the source gives no rounding rule), and the report says so. With three or more blanks it is `null`.
  - The lowest band is withheld (`''`, shown as "Incomplete") while a total is `null`. A higher band shows as soon as it is reached, marked "At least".
  - Combined severity: "No SAD" also needs PHQ-9 item 9 and the four risk questions (ideation, intent, self-harm, previous attempt).
  - `FLAG-INCOMPLETE-001` (medium) names what is unanswered. `FLAG-RISK-UNANSWERED` (high) fires when both PHQ-9 item 9 and the suicidal ideation question are blank.
- **Sources**: PHQ-9 bands and missing values, [NHS Data Dictionary](https://archive.datadictionary.nhs.uk/DD%20Release%20May%202013/data_dictionary/nhs_business_definitions/p/patient_health_questionnaire-9_de.asp@shownav=0.html) and [the touch-screen PHQ-9 study](https://pmc.ncbi.nlm.nih.gov/articles/PMC2610244/); SPAQ, [validity and usage study](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8123881/)
- **Known limit**: the published SPAQ criterion for SAD is a GSS of 11 or more **and** a seasonal problem rated at least moderate, and sources differ on the subsyndromal range. The form does not ask for the problem rating, so "SAD likely" rests on the GSS alone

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

- `bin/test-form seasonal-affective-disorder-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check seasonal-affective-disorder-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `seasonal-affective-disorder-assessment.front-end-with-html.v1` (HTML)
  - `seasonal-affective-disorder-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form seasonal-affective-disorder-assessment
```
