# Workplace Stress Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `workplace-stress-assessment`

## 1. Purpose

Workplace stress assessment using the UK HSE Management Standards Indicator Tool to measure perceived stress across seven organizational domains and identify teams or individuals at elevated risk of work-related ill health.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: HSE Management Standards Indicator Tool (35 items, 1-5 Likert scale)
- **Range**: 7 domain scores (1.0-5.0 each); overall risk Low / Moderate / High / Very High
- **Domains**: Demands, Control, Manager Support, Peer Support, Relationships, Role, Change
- **Response scales**: items 1 to 23 of the published tool use Never to Always; items 24 to 35 use Strongly disagree to Strongly agree
- **Domain score**: the mean of the domain's items, after 6 minus the answer for a negatively worded item, so a higher mean is always better
- **Categories**: the published cut-offs in the table below. The four concern names are this form's; HSE uses red, yellow, aqua and green

| Domain (items) | Low concern (80th centile and over) | Moderate (50th to 80th) | High (20th to 50th) | Very high (below the 20th) |
| --- | --- | --- | --- | --- |
| Demands (8) | 4.25 or more | 3.5 to under 4.25 | 2.875 to under 3.5 | under 2.875 |
| Control (6) | 4.33 or more | 3.5 to under 4.33 | 2.67 to under 3.5 | under 2.67 |
| Manager support (5) | 4.6 or more | 3.8 to under 4.6 | 3.0 to under 3.8 | under 3.0 |
| Peer support (4) | 4.75 or more | 4.0 to under 4.75 | 3.33 to under 4.0 | under 3.33 |
| Relationships (4) | 4.75 or more | 4.25 to under 4.75 | 3.75 to under 4.25 | under 3.75 |
| Role (5) | 5 only | none | 4.4 to under 5 | under 4.4 |
| Change (3) | 4.0 or more | 3.67 to under 4.0 | 2.67 to under 3.67 | under 2.67 |

Control and change cut-offs are exact thirds (4 1/3, 2 2/3, 3 2/3), as is peer support's
3 1/3. HSE gives role no 50th to 80th band, because so many people answer 5.

HSE designed the tool for groups of staff, and says the results only indicate where to look:
confirm them with staff, for example in focus groups. One person's result is not a diagnosis.

**Unanswered items.** A domain mean is given only when every item in it is answered. Until
then the engine puts the most favourable answer in each gap. If that best possible mean is
still outside the low band, its category is shown as "At least …" (`provisional`); otherwise
the category is `''`, shown as "Incomplete". The overall concern is the worst domain, with
the same rule: it is final only when all 35 items are answered or a domain is already very
high. The flag `FLAG-INCOMPLETE-001` (medium) names the unfinished domains.

**Bullying.** HSE reports any answer of "sometimes" or more often to "I am subject to
bullying at work", so `FLAG-REL-BULLY` is raised from "sometimes". The harassment flag is
raised from "often"; that cut-off is this form's own.

**Sources.** HSE, *Management Standards Indicator Tool*
(<https://www.hse.gov.uk/stress/assets/docs/indicatortool.pdf>); HSE, *Analysis Tool User
Manual*, appendix B, tables 1 and 2
(<https://www.frareg.com/cms/wp-content/uploads/history/news/documentazione/sicurezza/hse_analysistoolmanual.pdf>).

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

- `bin/test-form workplace-stress-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check workplace-stress-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `workplace-stress-assessment.front-end-with-html.v1` (HTML)
  - `workplace-stress-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form workplace-stress-assessment
```
