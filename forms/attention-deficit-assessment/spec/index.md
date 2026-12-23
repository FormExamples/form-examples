# Attention Deficit Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `attention-deficit-assessment`

## 1. Purpose

ADHD screening using the ASRS (Adult ADHD Self-Report Scale) v1.1 screener.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: ASRS Screener (Adult ADHD Self-Report Scale v1.1)
- **Range**: Part A (6 questions, screener) + Part B (12 questions, supplemental)
- **Categories**: 4 or more Part A answers in the darkly shaded range = symptoms highly consistent with adult ADHD; 0 to 3 = screen negative. Totals and subscores have no published cut-off and do not change the result
- **Subscores**: inattentive = questions 1-4 and 7-11, hyperactive-impulsive = questions 5-6 and 12-18 (nine each, 0-36). No presentation or subtype is derived: the ASRS does not define one.
- **Source**: WHO ASRS v1.1 symptom checklist; Kessler RC et al., Psychological Medicine 2005;35:245-256. Details in [`doc/scoring-rules.md`](../doc/scoring-rules.md).

### Incomplete questionnaires

Follows [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/).

- The six Part A questions are the scored items for the result. While one is unanswered and fewer than 4 answers are shaded, `classification` is `''`, shown as "Incomplete". With 4 or more shaded, the result is shown and `provisional` is true.
- `asrsTotal`, `partAScore`, `partBScore` and the two subscores are `null` while a question they add up is unanswered.
- `FLAG-INCOMPLETE-001` (medium) counts the unanswered questions out of 18.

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

- `bin/test-form attention-deficit-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check attention-deficit-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `attention-deficit-assessment.front-end-with-html.v1` (HTML)
  - `attention-deficit-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form attention-deficit-assessment
```
