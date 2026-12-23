# Medical Error Report — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `medical-error-report`

## 1. Purpose

Medical error reporting form for incident documentation, root cause analysis, and patient safety improvement. Uses WHO severity scale and NCC MERP harm categories.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: WHO Severity Scale + NCC MERP Harm Categories
- **WHO Severity Scale**:
  - Near Miss: Error occurred but did not reach patient (no harm)
  - Mild: Temporary minor harm, no intervention required
  - Moderate: Temporary significant harm, intervention required
  - Severe: Permanent harm to patient
  - Critical: Death or life-threatening event
- **NCC MERP Categories**:
  - A: Circumstances that have the capacity to cause error
  - B: Error occurred but did not reach patient
  - C: Error reached patient but caused no harm
  - D: Error reached patient, required monitoring to confirm no harm
  - E: Error contributed to temporary harm, required intervention
  - F: Error contributed to temporary harm, required hospitalization
  - G: Error contributed to permanent harm
  - H: Error required intervention to sustain life
  - I: Error contributed to patient death

### Overall risk and unanswered questions

`overallRisk` is this form's own summary, not part of either instrument: the highest grade among the fired rules, the WHO severity and the NCC MERP category (1–2 low, 3 moderate, 4 high, 5 critical).

A low risk is a conclusion about the whole incident, so it needs every answer that could raise it (see [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)):

- error type, WHO severity, NCC MERP category, preventability and recurrence likelihood;
- whether harm reached the patient, harm level, extended stay, readmission, permanent disability and death, unless no patient was involved or no harm reached the patient;
- whether duty of candour applies, and if so whether it is complete, unless no patient was involved;
- the contributing factors, while three or more could still be present;
- similar incidents.

While any of these is unanswered:

- a low risk is withheld: `overallRisk` is `''`, shown as "Incomplete";
- a moderate or high risk is shown with `provisional: true`, as "At least …";
- `FLAG-INCOMPLETE-001` (medium) names the unanswered questions.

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

- `bin/test-form medical-error-report` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check medical-error-report` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `medical-error-report.front-end-with-html.v1` (HTML)
  - `medical-error-report.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form medical-error-report
```
