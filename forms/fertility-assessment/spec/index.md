# Fertility Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `fertility-assessment`

## 1. Purpose

Fertility (sub-fertility) assessment aligned with NICE CG156, capturing reproductive history, menstrual and hormonal profile, lifestyle factors, and partner/semen analysis to guide investigation and treatment referral decisions.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: a concern score of this form's own, not a published instrument. The clinical thresholds follow NICE CG156 and the WHO 2021 semen-analysis limits
- **Range**: Low / Moderate / High concern
- **Categories**:
  - Low concern: Normal cycles, duration trying < 12 months (< 6 months if female partner ≥ 36), normal ovarian reserve, normal partner factors — advise continued attempts and lifestyle optimization
  - Moderate concern: Investigations completed with one or two modifiable factors identified — targeted treatment or optimization
  - High concern: Multiple abnormal investigations, known cause (e.g. tubal, severe male factor), or age-related reserve decline — early specialist/ART referral

**Score.** `concernScore` is the sum of the weights of the fired rules (`rules`): 0-2 low,
3-6 moderate, 7 or more high. NICE publishes no such score. NICE published an updated
fertility guideline, [NG257](https://www.nice.org.uk/guidance/ng257), on 31 March 2026; the
thresholds here are still those of
[CG156](https://www.nice.org.uk/guidance/cg156). Low ovarian reserve is an AMH of
5.4 pmol/L or less, an antral follicle count of 4 or less, or an FSH above 8.9 IU/L.

**Incomplete assessments.** Per [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md), an unanswered item is not a normal answer. The required
answers (`missingConcernAnswers`) are the female partner's date of birth, months trying,
cycle regularity and length, prior miscarriages and ectopic pregnancies (unless there was no
prior pregnancy), pelvic and surgical history, BMI, smoking, alcohol, drugs, and the male
partner's age and smoking. A result is required for every test marked as done. A semen
analysis and one ovarian reserve test are required only once investigation is due: after 12
months of trying, or after 6 months when the female partner is 36 or over. Before that, low
concern means "continue trying", not "tests are normal".

While an answer is missing, "low" is withheld (`''`, shown as "Incomplete"), `concernScore`
is `null` and `minimumScore` holds the sum so far. A moderate level already reached is marked
"at least" (`provisional`), because a missing answer can only add to the score. The
low-priority flag `FLAG-INCOMPLETE-001` names the missing answers.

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

- `bin/test-form fertility-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check fertility-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `fertility-assessment.front-end-with-html.v1` (HTML)
  - `fertility-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form fertility-assessment
```
