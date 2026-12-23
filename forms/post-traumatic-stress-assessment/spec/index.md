# Post-Traumatic Stress Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `post-traumatic-stress-assessment`

## 1. Purpose

Post-traumatic stress symptom screen based on the DSM-5-aligned PCL-5 (PTSD Checklist for DSM-5), used by clinicians to identify probable PTSD, monitor severity, and track response to trauma-focused therapy.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: PCL-5 (PTSD Checklist for DSM-5) — 20 items scored 0-4
- **Range**: 0-80 total score
- **Cut-off**: a total of 33 or more is at or above the provisional PTSD cut-off
- **DSM-5 symptom pattern**: at least 1 B, 1 C, 2 D and 2 E items rated 2 or more
- The two results are separate screening methods; either one leads to a
  recommendation for a structured clinical interview
- There are no published severity bands for the PCL-5, so the form gives none

Rules for the engines:

- `calculatePcl5(data)` is the entry function in both front ends.
- `totalScore` is `null` until all 20 items are answered; `answeredTotal` is the
  sum of the items answered so far. A cluster sub-score is `null` while one of
  its items is unanswered.
- `category` is `'Below cut-off'`, `'At or above cut-off'` or `''`. Unanswered
  items can only raise the total, so "below" is withheld (shown as "Incomplete")
  until every item is answered; "at or above" is shown as soon as the answers
  reach 33, with `provisional: true`.
- `probableDsm5Diagnosis` is `true` once the pattern is met, `false` once it
  cannot be met, and `null` while it depends on unanswered items. It does not
  need the cut-off to be reached.
- Rules: `PCL-001` cut-off reached; `PCL-002` pattern met.
- Flags: `FLAG-SELFHARM-001` (critical, item 16 rated 3 or more),
  `FLAG-DISSOCIATION-001` (high, items 3 and 8 both 3 or more),
  `FLAG-TRAUMA-ONGOING-001` (high), `FLAG-STRUCTURED-INTERVIEW-001` (medium,
  either method positive), `FLAG-NOT-ASSESSED-001` (medium, nothing answered),
  `FLAG-NOT-ASSESSED-002` (medium, counts the items answered),
  `FLAG-TRAUMA-UNSPECIFIED-001` (medium). None waits for the other items.

Source: Weathers et al. (2013), *The PTSD Checklist for DSM-5 (PCL-5)*, US
National Center for PTSD,
<https://www.ptsd.va.gov/professional/assessment/adult-sr/ptsd-checklist.asp>.
The Center suggests a cut-off of 31-33, lower for screening and higher for a
provisional diagnosis; this form uses 33.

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

- `bin/test-form post-traumatic-stress-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check post-traumatic-stress-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `post-traumatic-stress-assessment.front-end-with-html.v1` (HTML)
  - `post-traumatic-stress-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form post-traumatic-stress-assessment
```
