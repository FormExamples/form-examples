# Hematology Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `hematology-assessment`

## 1. Purpose

Haematological evaluation covering complete blood count, coagulation studies, peripheral blood film, iron studies, haemoglobinopathy screening, bone-marrow review, transfusion history, and current treatment, graded by the worst laboratory result.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: worst laboratory result against its reference range. This is the form's own method, not a published score
- **Range**: Normal / Mild / Moderate / Severe / Critical
- **Categories**:
  - Normal: every entered result is in range, and hemoglobin, white cells and platelets are entered
  - Mild, Moderate, Severe: the worst result deviates by 1-20, 21-50 or 51-100 of 100
  - Critical: a result crosses a critical limit (hemoglobin <7 g/dL, platelets <20, white cells <1.0 or >30 x10^9/L, INR >4.0, fibrinogen <100 mg/dL)

Rules:

- Deviation is 0 inside the reference range and rises in a straight line to 100 at a far limit
  (`lab-ranges`). The worst result sets the level. Results are never averaged: normal results
  must not hide a dangerous one. `worstResult` names it.
- Any high-concern rule (`HEM-001` to `HEM-005`, `HEM-021`) makes the level Critical and raises a
  high-priority flag.
- Rules and flags always run, however few results are entered.
- Without hemoglobin, white cells and platelets, a normal level is withheld: the level is
  `draft`, the score is `null`, and both UIs show "Incomplete". A higher level is provisional
  and shows as "At least ...". Critical is final. `missingItems` and `FLAG-INCOMPLETE-001` name
  what is missing. See
  [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md).
- The level covers numeric laboratory results only. Blood film, marrow and screening findings
  raise flags.

The reference ranges, far limits, critical limits and band limits are this form's own and are
not taken from a published grading. One range is used for both sexes, so hemoglobin 12-13 g/dL
in a man is not flagged although WHO defines anemia in men as below 13 g/dL. A clinician must
review them. WHO (*Guideline on haemoglobin cutoffs*, 2024) defines severe anemia in adults as
hemoglobin below 8.0 g/dL.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (14 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form hematology-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check hematology-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `hematology-assessment.front-end-with-html.v1` (HTML)
  - `hematology-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form hematology-assessment
```
