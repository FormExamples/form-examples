# Hearing Aid Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `hearing-aid-assessment`

## 1. Purpose

Hearing aid candidacy evaluation using the HHIE-S (Hearing Handicap Inventory for the Elderly - Screening) questionnaire.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: HHIE-S Score
- **Range**: 0-40
- **Categories**: 0-8 = No handicap, 10-24 = Mild to moderate handicap, 26-40 = Significant handicap
- **Items**: 10, each 0 (no), 2 (sometimes), or 4 (yes), so the total is always even.
  Emotional: 1, 2, 4, 7, 9. Social/situational: 3, 5, 6, 8, 10.
- **Sources**: the bands are from Lichtenstein, Bess and Logan, *JAMA*
  1988;259:2875-2878. The item wording and the E/S labels (E-1, E-2, S-3, E-4, S-5,
  S-6, E-7, S-8, E-9, S-10) are from the screening version published by the
  [USPSTF](https://uspstf.ahrq.gov/Home/GetFileByID/231), which gives the same bands.
- **Worked example**: "yes" to items 1 to 6 and "no" to the rest is 6 × 4 = 24, the top
  of the mild to moderate band.

### Unanswered questions

The published form tells people not to skip a question, so the total is for all ten
answers (see [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)).
While one is missing, the answers so far give the lowest total still possible:

- up to 8: no band and no total are given. `hhiesCategoryLabel` is `''` and
  `hhiesScore` is `null`, both shown as "Incomplete";
- 10 or more: the band and total are given with `provisional: true` and shown as
  "At least", for example "At least 14/40". "Significant handicap" is the highest band,
  so only its total is marked;
- `FLAG-INCOMPLETE-001` (medium) names the unanswered questions by number.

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

- `bin/test-form hearing-aid-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check hearing-aid-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `hearing-aid-assessment.front-end-with-html.v1` (HTML)
  - `hearing-aid-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form hearing-aid-assessment
```
