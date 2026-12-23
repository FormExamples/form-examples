# Anesthesiology Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `anesthesiology-assessment`

## 1. Purpose

UK NHS-aligned pre-operative anesthesiology assessment combining four validated scoring systems — ASA Physical Status Classification, Mallampati / Airway Score, Revised Cardiac Risk Index (RCRI / Lee Index), and STOP-BANG (OSA screening) — into a composite perioperative risk level, with flagged safety-critical issues and an anaesthetic plan.

See `doc/` for the full clinical grounding.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instruments**: ASA Physical Status (I-VI), Mallampati Airway Class (I-IV), RCRI (0-6), STOP-BANG (0-8)
- **Range**: Composite perioperative risk — Low / Moderate / High / Critical
- **Categories** (this form's own; none of the four instruments publishes a composite):

| Level | ASA class | Airway | RCRI | STOP-BANG |
| --- | --- | --- | --- | --- |
| Low | I, II | no factor | 0 | 0 to 2 |
| Moderate | III | one factor | 1 | 3 to 4 |
| High | IV | Mallampati IV, fixed neck, past difficult intubation, or two factors | 2 | 5 to 8 |
| Critical | V, VI | none | 3 or more | none |

  The overall risk is the worst of the four. Airway factors: Mallampati III, mouth opening under 3 cm, thyromental distance under 6.5 cm, limited neck movement, loose teeth or prominent incisors, limited jaw protrusion

### RCRI

One point each: high-risk surgery (intraperitoneal, intrathoracic or suprainguinal vascular),
ischaemic heart disease, heart failure, cerebrovascular disease, insulin treatment, and
creatinine over 177 µmol/L (Lee et al., *Circulation* 1999;100:1043-9). The clinician answers
the surgery question: the surgical grade does not decide it, because many major operations,
such as a hip replacement, are not high-risk surgery in this index.

Major cardiac event rates are the pooled figures of Devereaux et al., *CMAJ* 2005;173:627-34:
0.4%, 1.0%, 2.4% and 5.4% for 0, 1, 2 and 3 or more criteria. Lee's own validation cohort had
0.4%, 0.9%, 6.6% and 11%.

### Unanswered items

- ASA: no class, no band.
- Airway: low needs all five findings (Mallampati, mouth opening, thyromental distance, neck
  mobility, jaw protrusion). The dentition and past difficult intubation boxes cannot show
  "not asked"; unticked means no.
- RCRI and STOP-BANG: the score is `null` until every item is answered, and `partialScore`
  holds the points so far. A band above low that is already proven is shown as "At least …"
  (`provisional`). The top band is final. The event rate is shown only when it is final.
- Overall: low needs all four instruments complete. Otherwise the worst proven band is shown
  as "At least …", or `''` ("Incomplete") if none is above low.
- `FLAG-INCOMPLETE` (medium) names what is missing.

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

- `bin/test-form anesthesiology-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check anesthesiology-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `anesthesiology-assessment.front-end-with-html.v1` (HTML)
  - `anesthesiology-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form anesthesiology-assessment
```
