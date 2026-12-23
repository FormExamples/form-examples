# Psychiatry Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `psychiatry-assessment`

## 1. Purpose

Comprehensive psychiatric evaluation using the GAF (Global Assessment of Functioning) Scale with mental status examination, risk assessment, and capacity evaluation.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Global Assessment of Functioning (GAF), DSM-IV-TR Axis V
- **Method**: the clinician rates it from 1 to 100, using the worse of symptom severity and functioning. The form records the rating. It never computes it.
- **Range**: 1-100
- **Categories**: 91-100 = Superior functioning, 81-90 = Absent or minimal symptoms, 71-80 = Transient symptoms, 61-70 = Mild symptoms, 51-60 = Moderate symptoms, 41-50 = Serious symptoms, 31-40 = Major impairment, 21-30 = Serious impairment, 11-20 = Some danger, 1-10 = Persistent danger
- **Outside 1-100, or not a whole number**: treated as not rated. The scale reserves 0 for "inadequate information".

### Engine output

- `gafScore`: the clinician's rating, or `null`.
- `gafBand`: `'91-100'` down to `'1-10'`, or `''`. With no rating, both front ends show "Incomplete".
- `firedRules[]`: findings from the other sections for the clinician to weigh. They carry no points, because the GAF has no additive formula.

### GAF flags

| ID | When | Priority |
| --- | --- | --- |
| `FLAG-GAF-001` | No valid rating | medium |
| `FLAG-GAF-002` | Suicidal ideation is recorded and the rating is above 50. The scale names suicidal ideation as an example of the 41-50 band | high |

Safety flags do not depend on the rating, and fire as soon as their answer is given.

**Source.** American Psychiatric Association, *DSM-IV-TR* (2000), p. 34. The band wording was checked against the [Physiopedia summary](https://www.physio-pedia.com/Global_Assessment_of_Functioning_Scale). DSM-5 dropped the GAF in 2013; see [`doc/scoring-rules.md`](../doc/scoring-rules.md).

**Storage.** The rating belongs in `grade.gaf_score`, which is `NOT NULL` with a `CHECK` of 1 to 100, so an unrated assessment cannot be stored yet. The rationale has no column.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (15 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

**Outputs.** A grading object emitted by the engine: the recorded GAF (§3), `firedRules[]`, `additionalFlags[]`, and a clinical / administrative report. Rendered as HTML in the browser, exported as PDF via the SvelteKit endpoint, and convertible to FHIR R5 Bundle, XML, JSON, CSV, or TSV.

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

- `bin/test-form psychiatry-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check psychiatry-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `psychiatry-assessment.front-end-with-html.v1` (HTML)
  - `psychiatry-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form psychiatry-assessment
```
