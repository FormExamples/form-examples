# Bone Marrow Donation Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `bone-marrow-donation-assessment`

## 1. Purpose

Haematopoietic stem cell donor evaluation assessing HLA typing, health screening, anaesthetic fitness, and collection method suitability (peripheral blood stem cells vs bone marrow harvest).

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Donor Eligibility Classification with HLA Match Grading
- **Range**: Eligibility (suitable, conditionally suitable, unsuitable) + Risk Level (low, moderate, high, critical)
- **Categories**:
  - Suitable: Ideal match, healthy donor, no contraindications
  - Conditionally suitable: Minor health issues, partial match, requires further evaluation
  - Unsuitable: Contraindicated, significant health risks, poor match
- **Risk levels**:
  - Low: Ideal HLA match, healthy donor, no comorbidities
  - Moderate: Minor health issues, manageable conditions
  - High: Partial match, borderline fitness, significant comorbidities
  - Critical: Contraindicated, serious health risks, donor safety concerns

### Rules

Each rule has a grade from 1 to 4. The worst grade sets the risk: 4 critical,
3 high, 2 moderate, otherwise low. Critical suggests `unsuitable`, high and
moderate `conditionally-suitable`, low `suitable`. This grading is the form's
own; it is not a published instrument.

- **Hepatitis B core antibody (ID-008, grade 3).** A positive result needs
  further tests and a risk assessment even when HBsAg is negative: Directive
  2006/17/EC, Annex II, retained in UK law. It is also a high-priority flag.
- **Not voluntary (PS-005, grade 4).** A donor who does not say the decision is
  their own cannot donate.
- **Assessor's decision.** `eligibility` is the decision recorded on step 10,
  when there is one. `suggestedEligibility` is what the findings suggest, and
  the report shows both when they differ. A decision less cautious than the
  findings raises FLAG-CE-005 (high).
- **Collection method** is the final method only. A preference is not a decision,
  so without a final method the result is "Not determined".
- **Flags** for positive screens are `FLAG-ID-HIV`, `-HBSAG`, `-HBCAB`, `-HCV`,
  `-HTLV`, `-SYPHILIS` and `-TB`.

### Incomplete assessments

The band follows [`spec/incomplete-assessment`](../../../spec/incomplete-assessment/index.md).
The scored answers are those that a donor rule reads (`SCORED_ITEMS` in the
engine). Blank, "pending" and "undecided" all count as unanswered. While any is
unanswered, `suitable` and `low` are withheld (`''`, shown as "Incomplete"); a
worse result is shown at once, as "At least …" until it is critical.
`missingItems` lists the answers and FLAG-INCOMPLETE (medium) names them.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (10 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form bone-marrow-donation-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check bone-marrow-donation-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `bone-marrow-donation-assessment.front-end-with-html.v1` (HTML)
  - `bone-marrow-donation-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form bone-marrow-donation-assessment
```
