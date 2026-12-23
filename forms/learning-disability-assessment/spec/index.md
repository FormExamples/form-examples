# Learning Disability Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `learning-disability-assessment`

## 1. Purpose

Structured annual health check and adaptive-functioning assessment for people with a learning disability, aligned with the NHS England Annual Health Check and DSM-5-TR / ICD-11 criteria, producing a severity category and a personalized Health Action Plan with reasonable adjustments.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: NHS England Annual Health Check, with the form's own ten-item adaptive-functioning rating
- **Range**: Mild / Moderate / Severe / Profound
- **Categories (DSM-5-TR aligned)**:
  - Mild (IQ ~50-69 with limited adaptive deficits): Independent with support in complex tasks
  - Moderate (IQ ~35-49): Needs significant support with daily living
  - Severe (IQ ~20-34): Needs substantial support; limited communication
  - Profound (IQ < 20): Very limited understanding and communication; intensive support

**Score.** Ten adaptive-functioning items are each rated 0 (independent), 1 (some support),
2 (significant support) or 3 (full support). The mean gives the level: below 1.0 mild, 1.0 to
below 2.0 moderate, 2.0 to below 2.6 severe, 2.6 or more profound. The items and cut-offs are
the form's own. They are not a published adaptive behaviour scale, and DSM-5-TR gives no
cut-off scores; it asks for clinical judgement in the conceptual, social and practical
domains. The IQ range shown beside the level is the range usually quoted for it. The form
does not measure IQ.

**Incomplete assessments.** Per [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md), an unanswered item is not a normal answer. The level needs all ten
items. An unanswered item could be 0 or 3, so `minimumScore` counts it as 0. While an item is
missing, `adaptiveScore` is `null`, "mild" is withheld (`''`, shown as "Incomplete"), and a
higher level that `minimumScore` already reaches is marked "at least" (`provisional`). The
low-priority flag `FLAG-INCOMPLETE-001` names the missing items.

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

- `bin/test-form learning-disability-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check learning-disability-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `learning-disability-assessment.front-end-with-html.v1` (HTML)
  - `learning-disability-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form learning-disability-assessment
```
