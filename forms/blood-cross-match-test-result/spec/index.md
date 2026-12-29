# Blood Cross-Match Test Result — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `blood-cross-match-test-result`

## 1. Purpose

A UK NHS–aligned **blood cross-match / transfusion compatibility result
(report)** that a reporting clinician completes after pre-transfusion testing has
been performed in the transfusion laboratory. It is the **result/report
counterpart** to *Blood Cross-Match Test Request* (a referral): where the request
captures why testing should be done and whether it is safe to proceed, this form
records what the testing **found** and a structured **interpretation**. It
records the ABO/RhD group, the antibody screen and any antibodies identified, the
crossmatch / compatibility outcome and component availability, the identity-safety
checks (two-sample group-check rule, historical-group concordance), special
component requirements, the overall result status, narrative findings, the
impression, and recommended follow-up — then computes a **four-axis
interpretation grade** (result classification, abnormality severity / structured
reporting, report completeness, and follow-up urgency) plus a set of
safety-critical flags including an automatic **critical-result alert**. The
output is a structured transfusion-compatibility report.

This form is the transfusion-compatibility result counterpart to the
repository's other clinician-driven result forms. It is completed by a biomedical
scientist, transfusion practitioner, or consultant haematologist rather than by
the patient, and is aligned with British Society for Haematology (BSH)
pre-transfusion compatibility guidance, NICE NG24 *Blood transfusion*, and the
Serious Hazards of Transfusion (SHOT) recommendations on positive patient
identification, the two-sample group-check rule, and the prevention of ABO-
incompatible transfusion and Wrong Blood in Tube (WBIT).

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

- ABO and RhD group
- antibody screen
- crossmatch outcome
- for compatible units, a component and a positive count of units crossmatched
  and available. Electronic issue requires the component and available count
  but does not presume a serological crossmatch was performed
- impression

While any of these is missing:

- a normal classification, a severity of none, its reporting category, routine
  follow-up (urgency, timeframe and action) and the recommendation are
  withheld: each is empty, and shown as "Incomplete";
- an abnormal or critical finding is still classified, graded and escalated at
  once, and is provisional ("at least");
- the flag `F-INCOMPLETE-REPORT-001` (medium) names the missing items.

Unit counts use the wizard's whole-number range of 0–50. Missing or
invalid quantities cannot support routine issue. Zero available units, or
fewer than the recorded number crossmatched, is a shortage. Ignore stale
unit counts when testing was not performed. For a compatible crossmatch,
zero tested units cannot establish compatibility. Keep the five-section
documentation percentage distinct from the evidence needed for issue.

A reported critical status overrides less urgent interpretations and triggers
the critical alert. A reported abnormal status prevents a normal result,
withholds unestablished severity and requests review when there is no more
specific finding. Neither a reported normal status nor missing text
suppresses a raised finding. The existing incompatible, positive-screen
and identity alerts remain independent. Name the identity discrepancy
only for an identity problem. Show the incompatible crossmatch flag even
when there is also an identity problem. If no antibody identification is
recorded, say so in the report. Inconclusive results have no established
severity. Missing text, including null on import, counts as blank.

A positive screen alone raises the example alert and records
`positive-antibody-screen`. It does not identify an antibody or establish
clinical significance. See [JPAC chapter 13](https://www.transfusionguidelines.org/red-book/chapter-13-patient-testing-red-cell-immunohaematology.pdf)
on antibody identification.

Clinical history, comparison with earlier results and similar context lower the
completeness score, but do not hold back the result. Inconclusive is a recorded
outcome, not a synonym for blank.

A group and screen (crossmatch recorded as not performed) shows no unit to be
compatible. Its reporting category is `group-and-screen-only`, and the
recommended action asks for a crossmatch, or for electronic issue where local
criteria are met. Electronic issue needs a complete, authorised group and a
negative antibody screen, among other criteria ([Milkins et al., Transfusion
Medicine 2013; 23: 3–35](https://doi.org/10.1111/j.1365-3148.2012.01199.x),
section 7.5). If a crossmatch or emergency issue was requested but no
crossmatch was performed, retain the group-and-screen label and request
review before issue. Special requirements without confirmed compatibility
also require review. A group and screen alone needs no unit counts.

These are examples of consistency checks for the recorded results. They
cannot authorise issue or determine whether a patient meets local electronic
issue criteria. See also [South Tees Hospitals NHS Foundation Trust](https://www.southtees.nhs.uk/services/pathology/blood-transfusion-department/sample-requirements/).

`hasAnyAbnormalFinding` (Axis A's classification predicate) did not check for a non-compatible crossmatch with special requirements recorded, so that combination classified `normal` on Axis A while Axis B graded it independently. Fixed by adding `(specialRequirements.trim() !== '' && crossmatchResult !== 'compatible')` to `hasAnyAbnormalFinding` in both `js/rules.js` and `src/lib/engine/utils.ts`. Fixed 2026-09-06; previously verified and documented (not silently patched) in `examples/personas.json`.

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

- `bin/test-form blood-cross-match-test-result` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check blood-cross-match-test-result` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `blood-cross-match-test-result.front-end-with-html.v1` (HTML)
  - `blood-cross-match-test-result.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form blood-cross-match-test-result
```
