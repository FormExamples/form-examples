# Endocrinology Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `endocrinology-assessment`

## 1. Purpose

General endocrinology consultation assessment covering the thyroid, adrenal, glucose, reproductive, pituitary, and bone/calcium axes, integrating symptom review, clinical examination, and laboratory findings to characterize endocrine disturbance and guide management.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Endocrine Symptom & Biochemical Review (aligned to NICE endocrinology guidelines)
- **Range**: Normal / Subclinical / Mild / Moderate / Severe disturbance per axis
- **Categories** (per axis):
  - Normal: Clinical and biochemical indices within reference range
  - Subclinical: Biochemical abnormality without symptoms
  - Mild / Moderate / Severe: Progressive symptomatic disturbance requiring treatment escalation

This is the form's own per-axis review, not a published composite score. The rules below follow published guidance.

**Thyroid.** One TSH result does not make a diagnosis of overt disease, and does not justify starting treatment. Overt hypothyroidism is a raised TSH with FT4 below its range; a raised TSH with FT4 in range is subclinical (NICE NG145, *Thyroid disease: assessment and management*). NG145 1.5 considers levothyroxine for adults with subclinical hypothyroidism whose TSH is 10 mIU/L or higher on 2 separate occasions 3 months apart. So:

| TSH | FT4 | Thyroid status |
| --- | --- | --- |
| Over 10 | Under 9 | Severe: overt hypothyroidism |
| Over 10 | In range or not measured | Subclinical; `FLAG-THY-002` asks for FT4, or for a repeat after 3 months |
| Over 4 to 10 | Under 9 | Moderate |
| Over 4 to 10 | In range or not measured | Subclinical |
| Under 0.1 | FT4 over 25, or FT3 over 6.5 | Severe: overt hyperthyroidism (`FLAG-THY-001`) |
| Under 0.4 | Both in range or not measured | Subclinical |

Thyroid symptoms raise subclinical to mild.

**Adrenal.** Morning cortisol follows NICE NG243, *Adrenal insufficiency: identification and management*, for people aged 16 and over: below 150 nmol/L is suspected adrenal insufficiency (severe, `FLAG-ADR-001`: refer to endocrinology); 150 to 300 is uncertain (subclinical, `FLAG-ADR-004`: consider repeating the test, and seek advice if it stays there); above 300 makes it very unlikely.

**Unanswered items** ([`/spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)). An abnormal finding grades its axis at once. An axis is `normal` only when its key items are recorded and valid (negative or non-finite laboratory values are treated as unrecorded): thyroid TSH; adrenal morning cortisol; glucose HbA1c or fasting glucose, plus `knownDiabetes` (`yes` or `no`); reproductive infertility, libido change, galactorrhoea, (unless the patient is male) menstrual irregularity, and `sex` when `testosterone` is recorded; pituitary prolactin and visual disturbance; bone corrected calcium. Otherwise the axis is `''` ("Not assessed"). The key items are this form's choice.

`overallStatus` is the most severe axis. While any of the six axes is not graded, an overall `normal` is withheld (`''`, shown as "Incomplete") and any other status is shown with `provisional: true`. `FLAG-INCOMPLETE-001` (medium) names the axes.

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

- `bin/test-form endocrinology-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check endocrinology-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `endocrinology-assessment.front-end-with-html.v1` (HTML)
  - `endocrinology-assessment.front-end-with-svelte.v1` (SvelteKit)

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

Exercise the six axis grades, overall status and flag boundaries
in `examples/engine-checks.cjs` on both engines. Keep these assertions
independent of the generated persona expectations.

```sh
bin/test-personas endocrinology-assessment
bin/test-engine-parity endocrinology-assessment
bin/test-form endocrinology-assessment
```
