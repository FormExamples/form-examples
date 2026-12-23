# Mast Cell Activation Syndrome (MCAS) Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `mast-cell-activation-syndrome-assessment`

## 1. Purpose

MCAS symptom evaluation across dermatological, gastrointestinal, cardiovascular, respiratory, and neurological systems with trigger identification.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: symptom burden score, this form's own. It is not a published or
  validated scale, and it does not diagnose MCAS
- **Range**: 0-40: the sum of 20 symptom severities (0-3 each), capped at 40
- **Categories**: 0-10 Minimal, 11-20 Mild, 21-30 Moderate, 31-40 Severe symptom burden
- **Items**: four symptoms in each of five organ systems, each 0 (none), 1 (mild), 2
  (moderate), or 3 (severe):
  - dermatological: flushing, urticaria, angioedema, pruritus;
  - gastrointestinal: abdominal pain, nausea, diarrhoea, bloating;
  - cardiovascular: tachycardia, hypotension, presyncope, syncope;
  - respiratory: wheezing, dyspnoea, nasal congestion, throat tightening;
  - neurological: headache, brain fog, dizziness, fatigue.
- **Organ systems affected**: how many of the five have a severity above 0.
- **Worked example**: every severity 1 is 20 × 1 = 20, the top of Mild.

No published numeric scale matches this one. The diagnosis rests on consensus criteria,
which are not scored here: see [`doc/scoring-rules.md`](../doc/scoring-rules.md). The
report says so next to the score.

### Unanswered questions

Only an answer of "none" scores 0 (see
[`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)). While a
severity is unanswered, the sum so far is the lowest score still possible:

- up to 10: no category and no score are given. `mcasCategoryLabel` is `''` and
  `symptomScore` is `null`, both shown as "Incomplete";
- 11 to 39: both are given with `provisional: true` and shown as "At least", for example
  "At least 14/40". "Severe" is the highest category, so only its score is marked;
- 40: final, because the score is capped there;
- `FLAG-INCOMPLETE-001` (medium) counts the unanswered severities.

The other flags do not wait for a complete form.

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

- `bin/test-form mast-cell-activation-syndrome-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check mast-cell-activation-syndrome-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `mast-cell-activation-syndrome-assessment.front-end-with-html.v1` (HTML)
  - `mast-cell-activation-syndrome-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form mast-cell-activation-syndrome-assessment
```
