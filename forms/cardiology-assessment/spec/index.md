# Cardiology Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `cardiology-assessment`

## 1. Purpose

Cardiovascular evaluation using CCS Angina Classification and NYHA Heart Failure Classification with comprehensive cardiac risk profiling.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: CCS Angina Classification + NYHA Heart Failure Classification
- **Range**: CCS Angina Class I-IV, NYHA Heart Failure Class I-IV
- **Categories**:
  - CCS I: Angina only with strenuous exertion
  - CCS II: Slight limitation of ordinary activity
  - CCS III: Marked limitation of ordinary activity
  - CCS IV: Angina at rest or with any physical activity
  - NYHA I: No limitation of physical activity
  - NYHA II: Slight limitation; comfortable at rest
  - NYHA III: Marked limitation; comfortable only at rest
  - NYHA IV: Unable to carry on any physical activity without discomfort

### Overall risk

The two classes are published instruments: Campeau L. *Circulation*
1976;54:522–523 (CCS) and the New York Heart Association functional
classification (Criteria Committee, 9th ed., 1994). Each class is recorded as
answered; a blank class is `null`, shown "Not classified".

The overall risk is **this form's own rule**, not a published or validated
score. Each finding has a grade from 1 (mild) to 4 (critical), and the highest
one sets the risk:

| Highest grade | Overall risk | Also when |
| --- | --- | --- |
| 4 | critical | CCS IV or NYHA IV |
| 3 | high | CCS III or NYHA III |
| 2 | moderate | CCS II or NYHA II |
| 1 or none | low | |

- A previous heart attack is grade 4 when it was less than 12 weeks ago
  (CH-002) and otherwise grade 2 (CH-001), including one 12 to 26 weeks ago.
- **Unanswered items** ([`/spec/incomplete-assessment`](../../../spec/incomplete-assessment/index.md)).
  The rules read a blank as "no". While an unanswered item could still raise the
  risk, a low result is withheld (`overallRisk` is `''`, shown "Incomplete").
  A moderate, high or critical result is shown and `provisional` is true ("at
  least"). A follow-up question counts only once it applies, for example the
  LVEF only after an echocardiogram, or the NYHA class only with a heart-failure
  symptom. Hyperlipidaemia and family history do not count, because they are
  grade 1.
- The flag `FLAG-INCOMPLETE-001` (low) names the unanswered items.
- Omitted, null, whitespace and unrecognised choices leave required questions
  unanswered. The date of birth must be a real date no later than today.
  Check weeks since a recent heart attack (0–26 whole weeks) and LVEF
  (5–80%) against the wizard limits. Invalid entries cannot establish a
  score. Preserve other recorded findings on an incomplete assessment.
- A recent heart attack is evidence of a previous attack, even if the
  previous-attack answer is missing or contradictory. Use CH-001 when the
  timing is unknown and keep the grade provisional. Request clarification
  if a recent attack is recorded alongside a denial of any previous attack.
- BMI and estimated METs are calculated fields. Recompute them from current
  weight and height and from exercise tolerance respectively, including
  after import. A saved estimate cannot replace an unanswered question.
  Either a current BMI or an explicit obesity answer can resolve the
  obesity question. Either positive finding fires RF-006. An exercise
  tolerance below 4 METs raises both FC-001 and FLAG-FC-001.
- An echocardiogram requires LVEF and a stress test requires its result.
  If the procedure answer is missing, retain any raised finding on the
  incomplete assessment. An explicit no makes the follow-up inapplicable.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (9 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

**Outputs.** A grading object emitted by the engine: `ccsClass`, `nyhaClass`, `overallRisk`, `complete`, `provisional`, `firedRules[]`, `additionalFlags[]`, and a clinical / administrative report. Rendered as HTML in the browser, exported as PDF via the SvelteKit endpoint, and convertible to FHIR R5 Bundle, XML, JSON, CSV, or TSV.

## 5. Artefacts

Required artefacts and their current status:

| Subdirectory | Role |
| --- | --- |
| `sql` | source of truth |
| `xml` | generated |
| `fhir` | generated |
| `protobuf` | generated |
| `openapi` | generated |
| `front-end-with-html` | HTML + Lily (wizard + dashboard) |
| `front-end-with-svelte` | SvelteKit (wizard + dashboard) |
| `back-end-with-axum` | Rust + Axum JSON API |
| `back-end-with-axum-setup` | generated scaffold script |

Generated artefacts (XML, FHIR R5, Protocol Buffers, OpenAPI, Axum setup script) are never hand-edited; re-run the generators in [`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 6. Acceptance criteria

- `bin/test-form cardiology-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check cardiology-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `cardiology-assessment.front-end-with-html.v1` (HTML)
  - `cardiology-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form cardiology-assessment
```
