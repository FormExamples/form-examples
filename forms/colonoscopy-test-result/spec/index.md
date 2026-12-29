# Colonoscopy Test Result — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `colonoscopy-test-result`

## 1. Purpose

A UK NHS–aligned **colonoscopy procedure result (report)** that a reporting
clinician (endoscopist) completes after a lower-GI endoscopy has been performed.
It is the **result/report counterpart** to *Colonoscopy Test Request* (a
referral): where the request captures why a procedure should be done, this form
records what the procedure **found** and a structured **interpretation**. It
records the performed procedure and extent reached, bowel-preparation quality and
sedation, the clinical history, the narrative and structured findings, the polyp
count and largest-polyp size, biopsy / polypectomy and any complication, the
impression and recommended follow-up — then computes a **four-axis
interpretation grade** (result classification, abnormality severity / structured
reporting, report completeness, and follow-up urgency) plus a set of
safety-critical flags including an automatic **critical-result alert**. The
output is a structured endoscopy report.

This form is the lower-GI-endoscopy result counterpart to the repository's other
clinician-driven result forms, modelled on the `ct-scan-test-result` gold
template. It is completed by a gastroenterologist, colorectal surgeon,
nurse-endoscopist, or other reporting clinician rather than by the patient, and
is aligned with the BSG / JAG colonoscopy key performance indicators and quality
standards, the BSG / ACPGBI / PHE polyp-surveillance guidelines, and BSG
critical-result and actionable-reporting expectations.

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

- procedure (a recognized option)
- extent reached (a recognized option, not `incomplete`)
- bowel preparation quality (a recognized option, not `poor`)
- complication status (`none`, `bleeding`, `perforation`, or `other`)
- `normalExamination` ticked, or a structured finding or procedural limitation recorded
- valid polyp measurements when supplied (`polypCount` whole number `0`–`200`, `largestPolypMm` `0`–`200`)
- findings narrative
- impression

While any of these is missing or invalid:

- a normal classification, a severity of none, its reporting category, routine
  follow-up (urgency, timeframe and action) and the recommendation are
  withheld: each is empty, and shown as "Incomplete";
- an abnormal or critical finding is still classified, graded and escalated at
  once, and is provisional ("at least");
- the flag `F-INCOMPLETE-REPORT-001` (medium) names the missing items.

Clinical history, comparison with earlier results and similar context lower the
completeness score, but do not hold back the result.

### Precedence, polyp evidence, and inconclusive studies

- A positive `polypCount` (`>= 1`), a positive `largestPolypMm` (`> 0`), or
  `polypectomyPerformed` counts as polyp evidence alongside `polypsFound`, so a
  recorded polyp cannot be called normal if `polypsFound` was left unticked. A
  polyp of 20 mm or more is abnormal on Axis A and major on Axis B.
- Isolated `diverticulosis` fires `R-CLASS-ABNORMAL-02` (`abnormal`, `minor`,
  `incidental`, `recommended` follow-up).
- Raised critical (`massLesion` or `complication === 'perforation'`) and
  abnormal findings take precedence over `extentReached === 'incomplete'`,
  `bowelPreparationQuality === 'poor'`, a limiting procedural complication
  (`complication === 'bleeding'` or `'other'`), and a competing
  `normalExamination` tick.
- When no critical or abnormal finding is recorded, `extentReached === 'incomplete'`,
  `bowelPreparationQuality === 'poor'`, or a limiting complication (`bleeding`
  or `other`) classifies the study as `inconclusive`, with `abnormalitySeverity`
  withheld (`''`), `reportingCategory` set to `indeterminate`, `recommended`
  follow-up, and `F-INADEQUATE-TECHNIQUE-001` raised.
- The rendered report and PDF list "Normal examination" among structured
  findings only when `resultClassification === 'normal'`.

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

- `bin/test-form colonoscopy-test-result` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check colonoscopy-test-result` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `colonoscopy-test-result.front-end-with-html.v1` (HTML)
  - `colonoscopy-test-result.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form colonoscopy-test-result
```
