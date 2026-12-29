# Birth Control Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `birth-control-assessment`

## 1. Purpose

Contraceptive suitability evaluation using UK Medical Eligibility Criteria (UK MEC) categories with comprehensive risk profiling for DVT, cardiovascular disease, BMI, smoking, and migraine with aura.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: UK Medical Eligibility Criteria for Contraceptive Use, UKMEC 2016,
  amended September 2019 (FSRH). UKMEC 2025 has since replaced it: check the current
  edition before clinical use
- **Range**: UK MEC Category 1-4 for each of six methods
- **Categories**:
  - UK MEC 1: No restriction for use of the contraceptive method
  - UK MEC 2: Advantages of using the method generally outweigh the theoretical or proven risks
  - UK MEC 3: Theoretical or proven risks usually outweigh the advantages of using the method
  - UK MEC 4: Unacceptable health risk if the contraceptive method is used
- **Combined hormonal contraception (CHC)**: UK MEC has one column for the pill, the
  patch and the vaginal ring. The engine's `coc` result covers all three
- **Overall risk**: this form's own summary word for the highest category of any
  method (1 low, 2 moderate, 3 high, 4 critical). It is not part of UK MEC

A method's category is the highest that any answer gives it. The full table is in
[`doc/eligibility-criteria.md`](../doc/eligibility-criteria.md); both engines must hold the
same rows (`mec-rules`). A row fires one rule for each category it gives, with the methods
that have that category.

Rules that follow from this form's questions:

- **Broad questions.** Some questions cover several UK MEC rows, for example "cirrhosis"
  without its severity. The engine uses the most restrictive row that the answer could mean,
  and the rule text names the lower category that may apply.
- **Measured values count.** A blood pressure of 140/90 or over is used even when the
  hypertension question is blank or "no".
- **Starting a method.** Categories are those for starting. The form does not record a current
  method, so where continuing has a higher category the rule text says so.
- **Drug interactions are flags.** UKMEC 2016 gives them no category.

**Unanswered questions** follow [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md):

- No answer is filled in for the patient: every field starts blank.
- A method whose category could still rise is not final. UK MEC 1 is withheld and shows as
  "Incomplete"; UK MEC 2 or 3 shows as "At least MEC n"; UK MEC 4 is final.
- The overall risk follows the same rule and is `''` when withheld.
- `FLAG-INCOMPLETE-001` lists the unanswered questions. Safety flags do not wait for them.
- Weight and height are the inputs to BMI. The stored BMI is a derived value,
  never a substitute for either measurement. Recalculate it for grading,
  flags and display. Reject non-finite or non-positive measurements.
- A date of birth must be a real calendar date no later than today. Null,
  omitted and whitespace-only imported answers leave their questions open.
  Keep the existing exceptions for conditional questions. An affirmative
  age-and-smoking response can establish smoking even without a birth date.
- An unanswered breastfeeding question with no postpartum interval leaves
  both the breastfeeding and early postpartum intrauterine rows possible.
- A blank "weeks since giving birth" means no birth in the last 6 months, unless the patient
  is breastfeeding.

Source: FSRH, *UK Medical Eligibility Criteria for Contraceptive Use, UKMEC 2016 (amended
September 2019)*, summary table:
<https://www.cosrh.org/Common/Uploaded%20files/documents/fsrh-ukmec-summary-september-2019.pdf>.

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

- `bin/test-form birth-control-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check birth-control-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `birth-control-assessment.front-end-with-html.v1` (HTML)
  - `birth-control-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form birth-control-assessment
```
