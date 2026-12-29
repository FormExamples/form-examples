# Cardiac Stress Test Result — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `cardiac-stress-test-result`

## 1. Purpose

A UK NHS–aligned **cardiac stress / exercise test result (report)** that a
reporting clinician completes after a stress test has been performed. It is the
**result/report counterpart** to *Cardiac Stress Test Request* (a referral):
where the request captures why a stress test should be done and whether it is
safe, this form records what the test **found** and a structured
**interpretation**. It records the performed test type and protocol, the
clinical history, the haemodynamic and exercise response (peak heart rate,
percent-predicted heart rate, exercise duration, METs, blood-pressure response),
the structured ECG / symptom / arrhythmia findings, the overall positive /
negative / inconclusive conclusion, the **Duke treadmill prognostic score**, the
impression, and recommended follow-up — then computes a **four-axis
interpretation grade** (result classification, abnormality severity / structured
reporting, report completeness, and follow-up urgency) plus a set of
safety-critical flags including an automatic **critical-result alert**. The
output is a structured cardiology report.

This form is the cardiac-investigations result counterpart to the repository's
other clinician-driven result forms. It is completed by a cardiologist, cardiac
physiologist, consultant, registrar, or other reporting clinician rather than by
the patient, and is aligned with the ACC/AHA exercise-testing guidance, the Duke
treadmill score risk stratification, and ESC chronic coronary syndromes guidance.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

See [`index.md`](../index.md) for the scoring instrument, ranges, and categories applicable to this form.

### Incomplete reports

A blank or partly filled report must not say that the test was normal. This
rule is the same in every `-test-result` form, and follows [incomplete
assessments](../../../spec/incomplete-assessment/index.md). In this form, a
normal result rests on:

- recorded test type and protocol
- haemodynamic response
- test outcome (positive, negative or inconclusive)
- finding that made the test positive, or Duke treadmill score (for a positive test)
- impression

While any of these is missing:

- a normal classification, a severity of none, its reporting category, routine
  follow-up (urgency, timeframe and action) and the recommendation are
  withheld: each is empty, and shown as "Incomplete";
- an abnormal or critical finding is still classified, graded and escalated at
  once, and is provisional ("at least");
- the flag `F-INCOMPLETE-REPORT-001` (medium) names the missing items.

Clinical history, comparison with earlier results and similar context lower the
completeness score, but do not hold back the result. Inconclusive is a recorded
outcome, not a synonym for blank.

A test marked positive is abnormal at once. Its severity and follow-up are
withheld until there is a finding to grade them by: ischaemic ST change, chest
pain, arrhythmia, a hypotensive response, or the Duke treadmill score.
Early termination alone cannot supply the finding behind a positive test.

### Evidence for a negative conclusion

The haemodynamic alternatives are maximum heart rate, percent-predicted
heart rate, METs achieved or a recognized blood-pressure response. Use
finite numbers within the SQL limits. Zero heart rate, zero percent and
zero METs cannot on their own substantiate a normal conclusion. Omitted
or invalid measurements cannot supply a Duke band. A missing Duke score
is allowed on a negative test. An entered score outside the SQL range
requires correction before reporting normal. Absent, null and whitespace-only text
counts as missing. Exactly one outcome should be ticked. Flag conflicting
ticks as incomplete and preserve any raised finding.

For an otherwise negative exercise treadmill ECG, a recorded percent
below 85 triggers the example's submaximal warning and an inconclusive
result. The percentage alone cannot prove adequate effort. Do not infer
an exercise endpoint from the percentage for other modalities. An
inconclusive study without a raised finding has unknown severity and an
indeterminate reporting category. Preserve the existing early-termination
rule and all critical and abnormal findings. The Duke band is prognostic.
The existing handling of intermediate Duke scores on negative tests
remains a [clinical review question](../../../docs/clinical-review.md).

This example is unvalidated. See the [ACCF/AHA exercise testing discussion](https://www.ahajournals.org/doi/10.1161/CIR.0b013e318277d6a0)
on limitations of age-predicted maximum heart rate.

### Positive tests with only a Duke score

A positive test is never graded "none" or "no follow-up". When none of the
other findings is recorded, the Duke treadmill score sets the grade:

| Duke score | Severity | Follow-up | Recommendation |
| --- | --- | --- | --- |
| Low risk (+5 or more) | minor (`R-SEV-MINOR-02`) | recommended, within 6 weeks (`R-FU-RECOMMENDED-04`) | routine follow-up |
| Intermediate risk (-10 to +4) | moderate (`R-SEV-MODERATE-02`) | recommended, within 2 weeks (`R-FU-RECOMMENDED-01`) | further imaging |
| High risk (-11 or less) | major | critical alert | urgent review |

The flag `F-ABNORMAL-ACTION-002` (medium) asks for the finding that made the
test positive, or for the conclusion to be corrected. The low and intermediate
grades are this form's own rule, and no clinician has checked them.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (8 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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
| `front-end-with-html` | HTML + Lily (wizard + dashboard) |
| `front-end-with-svelte` | SvelteKit (wizard + dashboard) |
| `back-end-with-axum` | Rust + Axum JSON API |

Generated artefacts (XML, FHIR R5, Protocol Buffers, OpenAPI, Axum setup script) are never hand-edited; re-run the generators in [`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 6. Acceptance criteria

- `bin/test-form cardiac-stress-test-result` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check cardiac-stress-test-result` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `cardiac-stress-test-result.front-end-with-html.v1` (HTML)
  - `cardiac-stress-test-result.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form cardiac-stress-test-result
```
