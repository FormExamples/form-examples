# Casualty Card Form — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `casualty-card-form`

## 1. Purpose

A clinical document used in Emergency Departments (ED) and Minor Injury Units (MIU). Captures patient information from arrival through triage, assessment, treatment, and disposition.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

The form scores one instrument, **NEWS2** (Royal College of Physicians, 2017), from the vital signs in step 7. The tables are in [`doc/news2-scoring.md`](../doc/news2-scoring.md).

Pure function `calculateNEWS2(vitalSigns)`, the same in both front ends. It returns `totalScore`, `clinicalResponse` (`low`, `low-medium`, `medium`, `high` or `''`), `parameterScores[]`, `hasAnySingleScore3` and `complete`.

1. Seven scored items: respiratory rate, SpO2, systolic blood pressure, pulse, consciousness, temperature, supplemental oxygen. An unrecorded item scores `null`, not 0.
2. Consciousness is ACVPU: `alert` scores 0; `confusion` (new confusion), `verbal`, `pain` and `unresponsive` score 3. The RCP says to take confusion as new when it is not clear.
3. SpO2 uses Scale 1 only. **Do not use the score for a patient with a prescribed 88–92% target** (Scale 2 is not offered; see [`doc/news2-scoring.md`](../doc/news2-scoring.md)).
4. Response: 7 or more is `high`; 5–6 is `medium`; any single 3 is at least `low-medium`; otherwise `low`.
5. Incomplete sets follow [`spec/incomplete-assessment`](../../../spec/incomplete-assessment/index.md). While an item is unrecorded, a `low` response is withheld (`clinicalResponse` `''`, `totalScore` `null`, shown as "Incomplete"). A higher response already reached is kept and shown as provisional ("At least 5"). The `news2-incomplete` flag (low) names the missing items. Other flags do not wait.

Reference case, NEWS2 13: clinical trial protocol WA42380, NCT04320615, NEWS2 appendix, <https://cdn.clinicaltrials.gov/large-docs/15/NCT04320615/Prot_000.pdf>. Bands: RCP, <https://www.rcp.ac.uk/media/a4ibkkbf/news2-final-report_0_0.pdf>.

The safety flags are in [`doc/flagged-issues.md`](../doc/flagged-issues.md).

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (26 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form casualty-card-form` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check casualty-card-form` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `casualty-card-form.front-end-with-html.v1` (HTML)
  - `casualty-card-form.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form casualty-card-form
```
