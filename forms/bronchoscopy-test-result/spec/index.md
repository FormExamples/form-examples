# Bronchoscopy Test Result — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `bronchoscopy-test-result`

## 1. Purpose

A UK NHS–aligned **bronchoscopy (airway endoscopy) result (procedure report)**
that an operating clinician completes after a bronchoscopy has been performed. It
is the **result/report counterpart** to *Bronchoscopy Test Request* (a referral):
where the request captures why a bronchoscopy should be done and whether it is
safe, this form records what the procedure **found** and a structured
**interpretation**. It records the performed procedure and sedation, the extent
of the airway examined, the clinical history, the narrative and structured
findings, the samples taken, any procedural complication, the impression, and
recommended follow-up — then computes a **four-axis interpretation grade**
(result classification, abnormality severity / structured reporting, report
completeness, and follow-up urgency) plus a set of safety-critical flags
including an automatic **critical-result alert**. The output is a structured
bronchoscopy report.

This form is the airway-endoscopy result counterpart to the repository's other
clinician-driven result forms. It is completed by a respiratory physician,
thoracic surgeon, or other operating clinician rather than by the patient, and is
aligned with the British Thoracic Society (BTS) Quality Standards for Flexible
Bronchoscopy in Adults, the BTS guideline for diagnostic flexible bronchoscopy,
the National Optimal Lung Cancer Pathway, and NICE NG122 (lung cancer: diagnosis
and management).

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

- procedure and extent examined
- explicit normal examination when no finding or complication is recorded
- complication status (select none for an uncomplicated procedure)
- findings narrative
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
outcome, not a synonym for blank: when hypoxia or another unspecified
complication is recorded without an abnormal finding, classify the study as
inconclusive even if the impression is filled. Leave severity unknown,
retain the technique warning and request review using the existing
inconclusive pathway. Samples and sedation are optional. Treat omitted,
null and whitespace-only text as missing.

In this example, a bleeding finding and a bleeding complication trigger the
same critical alert. Neither field records volume. Avoid describing either
as massive haemoptysis. Preserve an endobronchial lesion, pneumothorax or
other raised finding ahead of a competing normal tick or a limited study.
Show a normal examination in the report only if the grade is normal.
Use the specific incidental rule when purulent secretions are the sole
finding. Document the complication separately even on an abnormal report.
The [BTS guideline](https://www.brit-thoracic.org.uk/document-library/guidelines/bronchoscopy/bts-guideline-for-diagnostic-flexible-bronchoscopy-in-adults/#page=12)
distinguishes complications of different severity. The example's alert
and follow-up rules require clinical review.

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

- `bin/test-form bronchoscopy-test-result` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check bronchoscopy-test-result` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `bronchoscopy-test-result.front-end-with-html.v1` (HTML)
  - `bronchoscopy-test-result.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form bronchoscopy-test-result
```
