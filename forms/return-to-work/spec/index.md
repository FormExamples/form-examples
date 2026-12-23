# Return to Work — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `return-to-work`

## 1. Purpose

A clinician-issued medical certificate authorizing an employee's return to
work after illness, injury, or extended absence. The form captures the
clinician's assessment, the period of validity, the patient's fitness
status, any workplace adjustments or restrictions, and a phased-return
plan where applicable. The output is a signed *Statement of Fitness for
Work* (aligned with the UK NHS **Med 3 "Fit Note"**), suitable to give to
the employee and to share with the employer's occupational-health team.

This is the clinical counterpart to the employee's own
self-certification: a clinician (GP, occupational-health physician,
hospital consultant, or registered nurse / pharmacist / physiotherapist
where the local Med 3 scheme permits) examines the patient and signs the
record. Short absences (≤ 7 calendar days in the UK) may be covered by
employee self-certification (SC2) and do not require this form.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

See [`index.md`](../index.md) for the scoring instrument, ranges, and categories applicable to this form.
The restriction priority is this form's own summary, not a published grade. The fitness
statement is the clinician's own choice from the Med 3; the engine never chooses one.

### Unanswered questions

See [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md).

- With no fitness outcome (and no override), `fitnessStatement` and `computedFitness` are
  `''`, shown as "Incomplete". They are never "Not fit" by default.
- "Routine" needs the fitness outcome and, unless the outcome is "Not fit", an answer about
  a phased return. An unticked adjustment is not an answer, so "May be fit" also needs at
  least one adjustment or a phased return. Until then `restrictionPriority` is `''`.
- If an adjustment is ticked, the safety-critical question must be answered, because it can
  raise the priority to "High-risk".
- "Standard" and "Restricted" have `provisional: true` while one of these is missing, shown
  as "At least …"; "High-risk" is final.
- `FLAG-INCOMPLETE-001` (medium) names the unanswered questions.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (12 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form return-to-work` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check return-to-work` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `return-to-work.front-end-with-html.v1` (HTML)
  - `return-to-work.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form return-to-work
```
