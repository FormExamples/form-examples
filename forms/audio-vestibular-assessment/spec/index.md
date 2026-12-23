# Audio-Vestibular Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `audio-vestibular-assessment`

## 1. Purpose

Combined audiology and vestibular (balance) assessment capturing presenting symptoms, otoscopic and audiometric findings, tympanometry, vestibular screening tests, and the Dizziness Handicap Inventory (DHI) to classify hearing loss severity and quantify vestibular handicap.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Pure-tone audiometry (WHO hearing loss grades) + Dizziness Handicap Inventory (DHI)
- **Range**: WHO grade Normal / Mild / Moderate / Severe / Profound combined with DHI 0-100
- **Categories (WHO hearing loss)**:
  - Normal: < 20 dB HL
  - Mild: 20-34 dB HL
  - Moderate: 35-49 dB HL
  - Moderately Severe: 50-64 dB HL
  - Severe: 65-79 dB HL
  - Profound: ≥ 80 dB HL
- **Categories (DHI)**:
  - No handicap: 0-16
  - Mild: 18-36
  - Moderate: 38-52
  - Severe: 54+

### Incomplete assessments

Per [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md), an unanswered item is not a normal answer.

- **Hearing grade.** The WHO grade is based on the average of the thresholds at 0.5, 1, 2 and 4 kHz in the better ear ([WHO, *World report on hearing*, 2021](https://www.who.int/publications/i/item/9789240020481)). An ear's average is `null` until all four air-conduction thresholds are measured, and the better-ear average is `null` until both ears are complete. A missing threshold could be anywhere from −10 to 120 dB HL, the range the form accepts.
- **DHI.** The total is `null` until all 25 items are answered, and each subscale until its own items are. `dhiMinimumTotal` counts the answers so far; a missing item could add 0 to 4.
- **Bands.** Each band is the least severe one still possible. "Normal" and "no handicap" are withheld (`''`, shown as "Incomplete") until they are certain. A higher band already reached is reported, and marked provisional ("At least: …") while it could still rise.
- **Asymmetry** is averaged over the frequencies measured in both ears, so that the retrocochlear flag does not wait for the full audiogram.
- **`FLAG-INCOMPLETE-001`** (low) counts the missing thresholds for each ear and the missing DHI items.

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

- `bin/test-form audio-vestibular-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check audio-vestibular-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `audio-vestibular-assessment.front-end-with-html.v1` (HTML)
  - `audio-vestibular-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form audio-vestibular-assessment
```
