# Ambulatory Blood Pressure Test Result — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `ambulatory-blood-pressure-test-result`

## 1. Purpose

A UK NHS–aligned **ambulatory blood pressure monitoring (ABPM) result
(report)** that a reporting clinician completes after a 24-hour ABPM (or home
blood pressure monitoring) period has been performed. It is the
**result/report counterpart** to *Ambulatory Blood Pressure Test Request* (a
referral): where the request captures why monitoring should be done, this form
records what the monitoring **found** and a structured **interpretation**. It
records the monitoring modality and recording adequacy, the clinical history,
the daytime / nighttime / 24-hour averaged blood pressures, the nocturnal dip
and dipper status, the narrative and structured findings, the impression, and
recommended follow-up — then computes a **four-axis interpretation grade**
(result classification, abnormality severity / structured reporting, report
completeness, and follow-up urgency) plus a set of safety-critical flags
including an automatic **critical-result alert**. The output is a structured
ABPM report.

This form is the cardiovascular-diagnostics result counterpart to the
repository's other clinician-driven result forms, and mirrors the gold template
`ct-scan-test-result`. It is completed by a GP, cardiologist, nurse,
pharmacist, or other reporting clinician rather than by the patient, and is
aligned with NICE NG136 *Hypertension in adults* and British and Irish
Hypertension Society (BIHS) / European Society of Hypertension (ESH) ABPM
guidance.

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

- recording adequacy (70–100% valid readings, or explicit confirmation
  when no percentage was recorded)
- daytime or 24-hour average blood pressure, with finite systolic and
  diastolic values from the same period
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
outcome, not a synonym for blank.

On import, treat absent and null text as unanswered, including the findings,
impression, clinical history and request reference. Continue grading raised
findings when other fields are missing.

A recorded percentage takes precedence over the adequacy checkbox. Outside
0–100% the percentage is invalid. Below 70%, in the absence of a raised
finding, the study is inconclusive even with an impression or a checked
box. Withhold severity, retain the indeterminate category and show repeat
monitoring for the legacy `further-imaging` code. Do not let inadequate
recordings hide raised readings. See the [2024 ESC guidance](https://academic.oup.com/eurheartj/article/45/38/3912/7741010)
on valid recordings. The percentage alone cannot verify the waking reading
count required for diagnosis by NICE.

The example preserves its automatic critical alert for a recorded severe
finding or any average with systolic at least 150 or diastolic at least 95.
This is a local alert rule. [NICE NG136](https://www.nice.org.uk/guidance/ng136/resources/hypertension-in-adults-diagnosis-and-management-pdf-66141722710213)
uses 150/95 for the ambulatory daytime part of stage 2. Severe hypertension
uses clinic measurements and same-day referral has separate criteria.
Do not describe the two thresholds as equivalent.

`hasAnyAbnormalFinding` (Axis A's classification predicate) did not check `nighttimeHypertensive`, so a nocturnal-hypertension-only study classified `normal` on Axis A while Axis B graded it independently. Fixed by adding `nighttimeHypertensive(r)` to `hasAnyAbnormalFinding`, and separately widened `F-UNEXPECTED-FINDING-001` to add `severeByAverages(r)` — both in `js/rules.js`/`js/flags.js` and `src/lib/engine/utils.ts`/`flagged-issues.ts`. Fixed 2026-09-06; previously verified and documented (not silently patched) in `examples/personas.json`.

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

- `bin/test-form ambulatory-blood-pressure-test-result` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check ambulatory-blood-pressure-test-result` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `ambulatory-blood-pressure-test-result.front-end-with-html.v1` (HTML)
  - `ambulatory-blood-pressure-test-result.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form ambulatory-blood-pressure-test-result
```
