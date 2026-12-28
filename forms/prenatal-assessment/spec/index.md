# Prenatal Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `prenatal-assessment`

## 1. Purpose

Antenatal evaluation covering pregnancy details, obstetric history, vital signs, laboratory results, and mental health screening with risk stratification.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Risk Stratification
- **Range**: Low / Moderate / High / Very high
- The engine adds the weights of the rules that fire: 0–2 Low, 3–5 Moderate, 6–9 High,
  10 or more Very high. The weights and bands are this form's own, not a published
  antenatal risk score.
- The Edinburgh Postnatal Depression Scale rule fires at 13 or more, a published cut-off.
  A [2020 meta-analysis](https://ora.ox.ac.uk/objects/uuid:81e19359-719b-4051-bc8d-b7d56b850e3e)
  (Levis and others, BMJ 371:m4022) found that 11 or more gives the best balance of
  sensitivity and specificity, and that 13 or more misses more women.

### Unanswered questions

"Low" needs an answer to every question the rules read (see
[`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)), with these
limits:

- the placental site is needed from 21 weeks, after the anomaly scan, and fetal movements
  from 24 weeks;
- fetal heart rate, glucose and group B streptococcus are not needed, because they are not
  routine at every visit. If recorded, they still count.

While an answer is missing:

- "Low" is withheld: `riskLevel` is `''`, shown as "Incomplete", and `riskScore` is
  `null`;
- "Moderate" and "High" have `provisional: true`, shown as "At least …", with the points so
  far; "Very high" is final;
- `FLAG-INCOMPLETE-001` (medium) names the unanswered questions.

Test each of the 28 required answers independently at 24 weeks, including the
four previous complications. At 20, 21, 23 and 24 weeks check the timing of
the two conditional questions. Check optional measurements both absent and
recorded, and preserve the points and flags for known findings.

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

- `bin/test-form prenatal-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check prenatal-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `prenatal-assessment.front-end-with-html.v1` (HTML)
  - `prenatal-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form prenatal-assessment
```
