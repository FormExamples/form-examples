# Mental Health Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `mental-health-assessment`

## 1. Purpose

Combined depression and anxiety screening using PHQ-9 (Patient Health Questionnaire-9) and GAD-7 (Generalized Anxiety Disorder-7) with risk assessment.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: PHQ-9 + GAD-7
- **Range**: PHQ-9 (0-27), GAD-7 (0-21)
- **Categories**: PHQ-9: 0-4 Minimal, 5-9 Mild, 10-14 Moderate, 15-19 Moderately severe, 20-27 Severe. GAD-7: 0-4 Minimal, 5-9 Mild, 10-14 Moderate, 15-21 Severe
- **Alcohol screen**: AUDIT-C (0-12), positive at 4 or more

Rules for the engines:

- A total is `null` until every item of its questionnaire is answered. While
  items are unanswered, "minimal" is withheld (`''`, shown as "Incomplete"); a
  higher severity is shown as soon as the answers given reach it, with
  `provisional: true` and "At least".
- Missing answers are not filled in. The NHS Data Dictionary allows one or two
  missing PHQ-9 items to be replaced by the mean of the others; this form does
  not, because the missing item may be item 9 (thoughts of self-harm).
- AUDIT-C: a person who never drinks is not asked the other two questions and
  scores 0 (WHO AUDIT manual). The severity and alcohol flags fire as soon as the
  answers given reach their limit.
- `FLAG-INCOMPLETE-001` (medium) counts the unanswered PHQ-9, GAD-7 and AUDIT-C
  items. Risk flags do not wait for it.

Sources: PHQ-9, Kroenke, Spitzer and Williams (2001); GAD-7, Spitzer et al.
(2006); AUDIT-C, Bush et al. (1998), with 4 as the published cut-off for men.
Other published AUDIT-C cut-offs are 3 for women and, on the UK government form,
5 for everyone.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (15 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form mental-health-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check mental-health-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `mental-health-assessment.front-end-with-html.v1` (HTML)
  - `mental-health-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form mental-health-assessment
```
