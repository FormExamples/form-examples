# Biopsy Test Result — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `biopsy-test-result`

## 1. Purpose

A UK NHS–aligned **biopsy histopathology result (report)** that a reporting
pathologist completes after a tissue or cytology specimen has been examined. It
is the **result/report counterpart** to *Biopsy Test Request* (a referral):
where the request captures why a biopsy should be done and how to triage it, this
form records what the specimen **showed** and a structured **interpretation**. It
records the specimen and procedure, the clinical history, the macroscopic and
microscopic descriptions, the definitive diagnosis with malignancy status,
tumour type, histological grade, resection-margin status and lymphovascular
invasion, immunohistochemistry and molecular results, the impression, and
recommended follow-up — then computes a **four-axis interpretation grade**
(result classification, abnormality severity / structured reporting, report
completeness, and follow-up urgency) plus a set of safety-critical flags
including an automatic **critical-result alert**. The output is a structured
histopathology report.

This form is the tissue-diagnostics result counterpart to the repository's other
clinician-driven result forms, and mirrors the `ct-scan-test-result` gold
template. It is completed by a consultant histopathologist, cytopathologist,
specialist registrar, or biomedical scientist rather than by the patient, and is
aligned with the Royal College of Pathologists (RCPath) *Standards and datasets
for reporting cancers*, the TNM Classification of Malignant Tumours (8th
edition, UICC), and the International Collaboration on Cancer Reporting (ICCR)
core-data recommendations.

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

- specimen adequacy
- resection margins (clear or explicitly not applicable for a normal result)
- recorded malignancy and lymphovascular invasion checkboxes (false is
  recorded, an absent or null imported value is unanswered)
- microscopic description
- diagnosis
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

### Evidence and conflicting findings

A blank margin cannot stand for clear or not applicable. A grade is optional
without a recorded malignancy. The report-section percentage measures
documentation separately from the evidence for a normal conclusion.
Missing, null and whitespace-only text in imported reports counts as blank.

Keep the example's critical triggers (involved margin, or malignancy with no
originating request reference). A linked malignancy, close margin or
lymphovascular invasion still produces an abnormal result on an inadequate
specimen. Retain the adequacy warning and further testing in that case unless
an urgent or critical rule takes priority. Without a raised finding, inadequate
specimens and suboptimal specimens without a diagnosis are inconclusive.
Show indeterminate with severity withheld. A suboptimal specimen with a
diagnosis still carries the adequacy flag. Never infer a benign category
from a missing or abnormal result. Keep any clinician-entered category in
the source data separately from the withheld interpretation.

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
| `openapi` | generated — not implemented |
| `front-end-with-html` | HTML + Lily (wizard + dashboard) — not implemented |
| `front-end-with-svelte` | SvelteKit (wizard + dashboard) |
| `back-end-with-axum` | Rust + Axum JSON API |

Generated artefacts (XML, FHIR R5, Protocol Buffers, OpenAPI, Axum setup script) are never hand-edited; re-run the generators in [`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 6. Acceptance criteria

- `bin/test-form biopsy-test-result` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check biopsy-test-result` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `biopsy-test-result.front-end-with-html.v1` (HTML)
  - `biopsy-test-result.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form biopsy-test-result
```
