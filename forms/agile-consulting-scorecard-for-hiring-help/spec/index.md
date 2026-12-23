# Agile consulting scorecard for hiring help — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `agile-consulting-scorecard-for-hiring-help`

## 1. Purpose

A self-assessment scorecard that helps an organization decide whether it is
ready to hire agile consulting help. The respondent walks through a
single-page, step-by-step questionnaire of **sixteen yes/no checklist
items** drawn from the four points of the *Agile Manifesto* and the twelve
*Principles behind the Agile Manifesto*, scores one point per "yes", and
receives a banded readiness verdict (Low / Medium / High) with rationale
and recommended next actions.

The point of the scorecard is to **save time and money** for the
organization: if the team cannot honestly tick most of the boxes, hiring
external agile consultants is unlikely to succeed and the organization
should instead invest in foundational work first.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: this form's own scorecard, from [`seed.md`](../seed.md). It is not a published or validated scale.
- **Engine**: `gradeScorecard(data)`, the same in both front-ends, with the same state shape. The identifiers are those of the `sql/` grade tables.

One point per "yes" among 16 items: manifesto items 1 to 4 (`m1` to `m4`) and items 5 to 16, which are principles 1 to 12 (`p1` to `p12`). The total is 0 to 16.

| Total | `computedBand` | `recommendation` |
| --- | --- | --- |
| 0–4 | `low` | `do-not-hire-yet` |
| 5 | `borderline` | `do-homework-first` |
| 6–10 | `medium` | `do-homework-first` |
| 11–16, no readiness flag | `high` | `trial-engagement` |
| 11–16, any readiness flag | `high` | `hire-with-focus-areas` |

### Unanswered items

This follows [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md). `high` is the reassuring band here, and a blank item could still be a "yes". So the engine works out the best total still possible (the "yes" answers plus the blanks):

- when that total is in the same band as the present one, the band is final;
- when it reaches `high`, the band and the recommendation are withheld (`''`, shown as "Incomplete");
- otherwise the best band is shown as an upper limit ("At best medium", `provisional: true`).

The total is shown as "At least N" while items are blank. A blank item is never counted as "no", so it raises no readiness flag, only `F-INCOMPLETE-001`.

### Rules

`R-MANIFESTO-1` to `-4` and `R-PRINCIPLES-1` to `-12` record each answer (`yes`, `no`, `unanswered`) and its point. `R-COMPOSITE-<BAND>` records the band, with an empty `grade`; it is left out when the band is withheld.

### Flags

| Flag | When | Priority |
| --- | --- | --- |
| `F-NO-SENIOR-LEADERSHIP-BUYIN-001` | Manifesto 4 is "no" | high |
| `F-NO-CUSTOMER-CONTACT-001` | Manifesto 1 or principle 1 (item 5) is "no" | high |
| `F-NO-WORKING-SOFTWARE-001` | Manifesto 2 and principle 7 (item 11) are both "no" | high |
| `F-NO-SUSTAINABLE-BUDGET-001` | Principle 8 (item 12) is "no" | medium |
| `F-NO-SELF-ORGANIZATION-001` | Principle 11 (item 15) is "no" | medium |
| `F-NO-REFLECTION-CULTURE-001` | Principle 12 (item 16) is "no" | medium |
| `F-INCOMPLETE-001` (category `other`) | An item is blank | medium |

### Override

The sponsor may set a final band. It counts only with a reason and a name; the report then shows the computed band and the final band.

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

- `bin/test-form agile-consulting-scorecard-for-hiring-help` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check agile-consulting-scorecard-for-hiring-help` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `agile-consulting-scorecard-for-hiring-help.front-end-with-html.v1` (HTML)
  - `agile-consulting-scorecard-for-hiring-help.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form agile-consulting-scorecard-for-hiring-help
```
