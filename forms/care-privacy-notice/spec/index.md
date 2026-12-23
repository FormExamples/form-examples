# Care Privacy Notice — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `care-privacy-notice`

## 1. Purpose

Read-and-acknowledge privacy notice form based on the BMA GDPR template for GP practices.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Completeness validation. It says whether the record is complete, nothing about the patient's health.
- **Engine**: `grade` gives `overallStatus`, `completenessPercent`, `firedRules` and `additionalFlags`. Both front-ends have the same engine and the same state shape.
- **Status**: `complete` only when all seven answers below are given; otherwise `incomplete`. Text of spaces only counts as missing.

| Rule | Missing answer |
| --- | --- |
| `REQ-PC-001` | Practice name |
| `REQ-PC-002` | Practice address |
| `REQ-PC-003` | Data Protection Officer name |
| `REQ-PC-004` | Data Protection Officer contact details |
| `REQ-AK-001` | The patient's tick in the acknowledgment box |
| `REQ-AK-002` | The patient's full name |
| `REQ-AK-003` | The date of acknowledgment |

The practice details count because [UK GDPR Article 13(1)(a) and (b)](https://www.legislation.gov.uk/eur/2016/679/article/13) say a notice must give the identity and contact details of the controller and the contact details of the data protection officer. A signature on a notice without them does not show that the patient was informed. (The DPO's **name** is this form's own requirement.)

| Flag | When | Priority |
| --- | --- | --- |
| `FLAG-NOACK-001` | The box is not ticked | high |
| `FLAG-CONFIG-001` | The notice lacks the practice name, the DPO name or the DPO contact details | high |
| `FLAG-NAME-001` | The typed name has one or two letters | medium |

An imported record keeps the date the patient gave.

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
| `front-end-with-html` | HTML + Lily (wizard + dashboard) |
| `front-end-with-svelte` | SvelteKit (wizard + dashboard) |
| `back-end-with-axum` | Rust + Axum JSON API |
| `back-end-with-axum-setup` | generated scaffold script |

Generated artefacts (XML, FHIR R5, Protocol Buffers, OpenAPI, Axum setup script) are never hand-edited; re-run the generators in [`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 6. Acceptance criteria

- `bin/test-form care-privacy-notice` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check care-privacy-notice` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `care-privacy-notice.front-end-with-html.v1` (HTML)
  - `care-privacy-notice.front-end-with-svelte.<id>.v2` (SvelteKit; v2 since the state took the HTML form's shape)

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
bin/test-form care-privacy-notice
```
