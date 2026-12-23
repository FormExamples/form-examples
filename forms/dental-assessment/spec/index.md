# Dental Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `dental-assessment`

## 1. Purpose

Oral health evaluation using the DMFT (Decayed, Missing, Filled Teeth) Index with periodontal and radiographic assessment.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: DMFT (Decayed, Missing, Filled Teeth) Index
- **Range**: 0-28 (permanent teeth, third molars excluded)
- **Counts**:
  - D: Number of decayed teeth
  - M: Number of teeth missing because of caries
  - F: Number of filled teeth
  - Total DMFT: Sum of D + M + F
- **Caries-experience groups**: caries-free 0, very low 1-5, low 6-10, moderate
  11-15, high 16-20, very high 21-28. These are this form's own. The WHO levels
  apply to the mean DMFT of a population, not to one patient. DMFT measures past
  and present caries, not the risk of new caries

Rules for the engines:

- `dmftScore` is `null` until all three counts are entered (0 is an answer), and
  when the counts add up to more than 28. `enteredTotal` is the sum so far.
- While a count is blank, "caries-free" and "very low" are withheld (`''`, shown
  as "Incomplete"). A higher group is shown as soon as the counts reach it, with
  `provisional: true`, because a blank count can only raise the total.
- `FLAG-INCOMPLETE-001` (medium) names the blank counts.
  `FLAG-DMFT-RANGE-001` (medium) asks for a check when the counts exceed 28.
- Rules `DMFT-001` to `DMFT-006` fire only on a final total.

Sources: Klein, Palmer and Knutson (1938), *Public Health Rep* 53 751-65; World
Health Organization, *Oral Health Surveys: Basic Methods*, 5th edition (2013).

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

- `bin/test-form dental-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check dental-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `dental-assessment.front-end-with-html.v1` (HTML)
  - `dental-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form dental-assessment
```
