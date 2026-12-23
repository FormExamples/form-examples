# Ophthalmology Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `ophthalmology-assessment`

## 1. Purpose

Ophthalmic evaluation covering visual acuity, anterior and posterior segment examination, visual fields, and functional impact assessment.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Vision grade: the worst grade that any rule gives, from best-corrected
  acuity, intraocular pressure, the segment and pupil findings, systemic disease and
  functional impact. It is this form's own summary, not the WHO vision impairment
  category.
- **Range**: Normal / Mild / Moderate / Severe / Blindness
- **Acuity in the better eye**: mild from 6/9 to 6/12, moderate from 6/18 to 6/60, severe
  below 6/60 to 3/60, blindness below 3/60. Counting fingers, hand movements, light
  perception and no light perception (CF, HM, LP or PL, NLP or NPL) grade as blindness.
- ICD-11 9D90 differs at the top of the scale: 6/12 or better is no impairment, and worse
  than 6/12 to 6/18 is mild
  ([ICD-11 9D90](https://www.findacode.com/icd-11/code-1103667651.html)). Its severe and
  blindness limits (worse than 6/60, worse than 3/60) are the same as here.

### Unanswered findings

"Normal" needs every finding the rules read (see
[`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)): both
best-corrected acuities and pressures, cornea, lens, fundus, disc, macula, vessels,
vitreous, RAPD, whether a field test was done (and its results if so), diabetes (and
retinopathy if so), thyroid eye disease, driving, reading and falls risk. An acuity that
cannot be read counts as unanswered.

- While one is missing, "Normal" is withheld: `vaGrade` is `''`, shown as "Incomplete".
- "Mild" is provisional while any is missing, and "Moderate" while neither eye has an
  acuity: `provisional: true`, shown as "At least …".
- `FLAG-INCOMPLETE-001` (medium) names the unanswered findings.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (15 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form ophthalmology-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check ophthalmology-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `ophthalmology-assessment.front-end-with-html.v1` (HTML)
  - `ophthalmology-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form ophthalmology-assessment
```
