# Blood Test Result — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `blood-test-result`

## 1. Purpose

A UK NHS–aligned **blood / pathology test result (report)** that a reporting
clinician completes after a blood specimen has been analysed. It is the
**result/report counterpart** to *Blood Test Request* (a referral / test order):
where the request captures which tests should be done, this form records the
quantitative **result values** the laboratory measured and a structured
**interpretation**. It records the specimen and its condition, the clinical
history, the analyte result values across the common panels (full blood count,
urea & electrolytes / renal, liver function, inflammation, glycaemic, endocrine,
haematinics, and coagulation), the overall result status with abnormal- and
critical-value flags, the narrative and impression, and recommended follow-up —
then computes a **four-axis interpretation grade** (result classification,
abnormality severity / structured reporting, report completeness, and follow-up
urgency) plus a set of safety-critical flags including an automatic
**critical-result (panic-value) alert**. The output is a structured pathology
report.

This form is the laboratory-medicine result counterpart to the repository's
other clinician-driven result forms (it mirrors the *CT Scan Test Result* gold
template). It is completed by a pathologist, reporting biomedical or clinical
scientist, or authorizing clinician rather than by the patient, and is aligned
with the Royal College of Pathologists (RCPath) best-practice recommendations on
the communication of critical and unexpected pathology results and with UK
Pathology Harmony consensus reference ranges.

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

- specimen type and condition
- at least one measured result value
- overall result status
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
outcome, not a synonym for blank: an insufficient specimen with no
impression is inconclusive even beside an abnormal value, which may be an
artefact of the specimen. Severity, follow-up and flags still show that value.

The example requires a recognised specimen type and condition and an explicit
overall status. Each analyte is optional. Only finite, non-negative numbers
count as measurements, including zero. Omitted, null and invalid values
contribute neither a measurement nor a structured band. Missing text includes
null, omitted and whitespace-only answers. Withhold the display category
alongside an incomplete reassuring grade, even when a category was entered.

A haemolysed, lipaemic, clotted or insufficient specimen raises a quality
warning. Where the result would otherwise be normal, use inconclusive,
indeterminate category, unknown severity and the existing repeat-test
pathway. This example cannot assess interference per analyte. A raised
finding retains its existing priority, including the insufficient-specimen
exception above. Critical values still depend on the reporter's critical
flag or overall critical status. There are no inferred laboratory panic
limits. See the [laboratory guide](https://www.wuth.nhs.uk/media/29829/haematology-user-guide-v-95_doc.pdf#page=28)
for the distinction between specimen quality and test-specific validity.
These example rules require clinical review.

`hasAnyAbnormalFinding`-equivalent `hasAbnormalResult` (Axis A's classification predicate) did not look at a deviating structured band (eGFR CKD stage or HbA1c band), so a report with only that kind of finding classified `normal` on Axis A while Axis B graded it independently. Fixed via a new, separate `hasAnyClassifiableAbnormality` predicate used only by `classifyResult` — deliberately **not** folded into `hasAbnormalResult` itself, since `gradeSeverity` calls the narrower predicate first for its own 'moderate' tier and folding the structured-band check in directly would have made its dedicated 'minor' branch unreachable dead code (caught by a real Vitest regression during the fix, not by inspection). Fixed 2026-09-06; previously verified and documented (not silently patched) in `examples/personas.json`.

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

- `bin/test-form blood-test-result` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check blood-test-result` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `blood-test-result.front-end-with-html.v1` (HTML)
  - `blood-test-result.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form blood-test-result
```

## Concurrent structured findings

Evaluate eGFR and HbA1c independently for classification and severity.
A non-deviating measurement must never suppress the other measurement's
finding. When deriving a single display label, prefer a deviating band,
with eGFR first on ties. A supplied category still controls display only.

The public follow-up helper also accepts an explicit major severity
without a critical value. That combination calls for the existing urgent
branch. Test it directly because the composite grader only derives major
severity from a critical value, which always takes precedence.
