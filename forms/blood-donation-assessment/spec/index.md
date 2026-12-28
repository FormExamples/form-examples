# Blood Donation Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `blood-donation-assessment`

## 1. Purpose

Blood donation eligibility screening aligned with the JPAC Donor Selection Guidelines used by UK NHSBT, covering donor demographics, health status, medications, recent illness, travel history, lifestyle risk, and vital signs to determine donation eligibility.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: JPAC Donor Selection Guidelines (DSG)
- **Range**: Eligible / Temporarily Deferred / Permanently Deferred
- **Categories**:
  - Eligible: No deferral criteria triggered; donor may proceed
  - Temporarily Deferred: Time-limited deferral (e.g., recent travel, recent illness, pregnancy)
  - Permanently Deferred: Lifelong deferral (e.g., certain infections, CJD risk, some medication histories)

### Incomplete assessments

Per [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md), an unanswered item is not a normal answer.

- "Eligible" needs an answer to every question that a deferral rule reads: date of birth, sex, weight and donor type; the general health, medical history, recent illness, travel, lifestyle, pregnancy and transfusion questions; haemoglobin; and the three consents to information, donation and testing.
- Not needed: the pregnancy and breastfeeding questions for a male donor, and the last donation date unless the donor is a regular donor. Blood pressure, pulse and temperature are checked when recorded.
- Until then "eligible" is withheld (`''`, shown as "Incomplete"). A permanent deferral is final. A temporary deferral is reported at once and marked provisional ("At least: …"), because an unanswered question could make it permanent.
- `FLAG-INCOMPLETE-001` (low) counts the unanswered questions in each section.

Check the required answers individually for a regular donor, including all
three pregnancy answers when applicable. A missing optional measurement
cannot count as an abnormal reading. Check the normal and out-of-range
boundaries separately. Reject impossible dates and dates in the future for
birth and for a required previous donation when assessing completeness.
Use UTC calendar dates for both age and donation intervals.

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

- `bin/test-form blood-donation-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check blood-donation-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `blood-donation-assessment.front-end-with-html.v1` (HTML)
  - `blood-donation-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form blood-donation-assessment
```
