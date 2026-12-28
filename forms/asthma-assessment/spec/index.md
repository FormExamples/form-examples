# Asthma Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `asthma-assessment`

## 1. Purpose

Asthma control evaluation using the ACT (Asthma Control Test) scoring instrument.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: ACT Score (Asthma Control Test)
- **Range**: 5-25
- **Categories**: 5-15 = Very poorly controlled, 16-19 = Not well controlled, 20-24 = Well controlled, could be better, 25 = Well controlled
- **Source**: Nathan RA et al. (2004), *J Allergy Clin Immunol* 113:59-65. The published cut-off is 19 or less for asthma that is not well controlled. See [`doc/act-scoring-rules.md`](../doc/act-scoring-rules.md).

### Unanswered questions

All five questions are needed. A high ACT score is good, so a blank question could still be worth 5.

- With any question blank, `actScore` is `null`.
- If the best total still possible is 20 or more, `controlLevel` is `''`, shown as "Incomplete".
- If it is 19 or less, `controlLevel` is the best level still possible, and `provisional` is true ("At best").
- `FLAG-ACT-001` (medium) names the blank questions. All other flags fire as soon as their own answer is given.

**Storage.** `grade.control_level` has a `CHECK` without `''`, and defaults to `not_well_controlled`, so an incomplete result cannot be stored as such yet.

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

- `bin/test-form asthma-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check asthma-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `asthma-assessment.front-end-form-with-html.v1` (HTML)
  - `asthma-assessment.front-end-with-svelte.<id>.v1` (SvelteKit)

Both versions read pre-rename demographics in saved drafts and imported JSON.
Current keys take precedence even when intentionally blank. Imports replace
all answers after confirmation and invalidate the previous grade.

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

Exercise each ACT response and omission, control bands and individual flag thresholds
in `examples/engine-checks.cjs` on both engines. Keep these assertions
independent of the generated persona expectations.

```sh
bin/test-personas asthma-assessment
bin/test-engine-parity asthma-assessment
bin/test-form asthma-assessment
```
