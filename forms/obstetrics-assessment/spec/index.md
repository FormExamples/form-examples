# Obstetrics Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `obstetrics-assessment`

## 1. Purpose

Antenatal obstetric assessment aligned with NICE NG201, stratifying pregnancies into low, moderate, and high risk to allocate care pathway (midwifery-led, obstetrician-led, or multidisciplinary) and to schedule surveillance, screening, and birth planning.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: this form's own list of antenatal risk factors, informed by NICE NG201 (*Antenatal care*), NG133, NG3 and CG192. NICE publishes no low, moderate or high antenatal score; the levels and the `NG201-` rule IDs are the form's own
- **Range**: Low Risk / Moderate Risk / High Risk
- **Categories**:
  - Low Risk: No obstetric, medical, or social risk factors — midwifery-led care
  - Moderate Risk: Modifiable risk factors requiring obstetric input at key milestones
  - High Risk: Significant pre-existing or pregnancy-related pathology — consultant-led / multidisciplinary care

### Unanswered questions

Any high rule gives high at once. A moderate level is shown as "At least moderate"
(`provisional`) until every question that a rule reads is answered. A low level is given only
then; before that the level is `''`, shown as "Incomplete". `FLAG-INCOMPLETE-001` (medium)
counts the unanswered questions in each section.

These questions count as unanswered only when they apply:

- Previous-pregnancy questions: always, unless gravidity is 1.
- Combined test: once gestation is past 14+1 weeks; anomaly scan findings: past 20+6 weeks
  (NICE NG201 gives 11+2 to 14+1 and 18+0 to 20+6 weeks).
- Fetal movements and growth concern: from 24+0 weeks.
- Glucose tolerance test: past 28 weeks (NICE NG3 gives 24 to 28 weeks). "Not indicated" is an
  answer.

The gestation itself is therefore needed for a low level.

### Estimated due date

The due date is the last menstrual period plus 280 days (Naegele's rule), counted in UTC days,
so the clock change does not move it. Example: 1 January 2026 gives 8 October 2026.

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

- `bin/test-form obstetrics-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check obstetrics-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `obstetrics-assessment.front-end-with-html.v1` (HTML)
  - `obstetrics-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form obstetrics-assessment
```
