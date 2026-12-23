# Sundowner Syndrome Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `sundowner-syndrome-assessment`

## 1. Purpose

Sundowner syndrome (sundowning) evaluation using Cohen-Mansfield Agitation Inventory (CMAI) scoring and Neuropsychiatric Inventory (NPI) for behavioural symptoms in elderly patients, particularly those with dementia.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instruments**: Cohen-Mansfield Agitation Inventory (CMAI) + Neuropsychiatric Inventory (NPI)
- **CMAI Range**: 29-203 (29 items scored 1-7)
- **NPI Range**: 0-144 (12 domains, frequency x severity, 0 for a domain that is not present)
- **CMAI bands**: mild 29-45, moderate 46-75, severe 76-120, critical above 120.
  These are this form's own grouping of the total. Neither instrument has
  published severity bands, and a total does not show which behaviours occur:
  aggression and self-harm are flagged from their own items

Rules for the engines:

- `gradeSundowner(data)` is the entry function in both front ends.
- `cmaiScore` is `null` until all 29 items are rated. `cmaiLowestTotal` is the
  lowest total still possible, counting an unanswered item as 1.
- `severity` is the CMAI band. While items are unanswered the lowest band is
  withheld (`''`, shown as "Incomplete"); a higher band is shown as soon as
  `cmaiLowestTotal` reaches it, with `provisional: true`.
- Each NPI domain starts with its screening question (`present`). "No" scores 0;
  "yes" needs both frequency and severity. `npiScore` is `null` until all 12
  domains are answered. The NPI total has no band.
- A domain score of 4 or more is listed as elevated (`NPI-DOMAINS`), the usual
  convention for a clinically significant symptom.
- `FLAG-INCOMPLETE-001` (medium) counts the CMAI items and NPI domains answered.
  The other flags do not wait for them.

Sources: Cohen-Mansfield, Marx and Rosenthal (1989), *J Gerontol* 44(3) M77-84
(CMAI); Cummings et al. (1994), *Neurology* 44(12) 2308-14 (NPI); Peters et al.
(2015), *Am J Psychiatry* 172(5) 460-5 (domain score of 4 or more).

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

- `bin/test-form sundowner-syndrome-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check sundowner-syndrome-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `sundowner-syndrome-assessment.front-end-with-html.v1` (HTML)
  - `sundowner-syndrome-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form sundowner-syndrome-assessment
```
