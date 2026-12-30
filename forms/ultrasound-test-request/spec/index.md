# Ultrasound Test Request — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `ultrasound-test-request`

## 1. Purpose

A UK NHS–aligned **general (non-obstetric) diagnostic ultrasound request
(referral)** that a clinician completes to request an ultrasound examination —
abdominal, pelvic, renal-tract, hepatobiliary, small-parts (thyroid, scrotum,
breast), soft-tissue, vascular (Doppler, DVT, carotid), or musculoskeletal. It
records the requested examination, the clinical indication and specific
question, relevant history, preparation requirements, and the requested urgency
— then computes a **four-axis grading** (appropriateness, preparation /
technical suitability, request completeness, and triage priority) plus a set of
safety-critical flags. The output is a vetting report that supports the imaging
department's triage and booking decision.

This form is the general-imaging counterpart to the repository's obstetric
`pregnancy-ultrasound-test-request` and the other clinician-driven request
forms. It is completed by a radiologist, GP, hospital doctor, surgeon, or
sonographer rather than by the patient, and is aligned with the ACR
Appropriateness Criteria and the Royal College of Radiologists' iRefer
referral guidelines.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

The engine grades each request on **four independent axes**, each citable to a
recognized body. Axes are orthogonal: a highly appropriate request can still be
incomplete, technically limited, or urgent.

| Axis | Instrument | Output |
| --- | --- | --- |
| **A. Appropriateness** | ACR Appropriateness Criteria (1–9 ordinal) | usually-appropriate (7–9) / may-be-appropriate (4–6) / usually-not-appropriate (1–3) |
| **B. Preparation / technical suitability** | Prep checklist (fasting / full bladder) + body-habitus caveats | ok / caution / limited (+ prep requirements) |
| **C. Request completeness** | Mandatory-field checklist, indication + clinical question weighted highest | 0–100 % complete (+ missing fields) |
| **D. Triage priority** | Red-flag escalation rules | routine / urgent / emergency (+ target timeframe) |

A red-flag (suspected DVT, suspected testicular torsion, suspected AAA)
**auto-escalates** the triage tier regardless of the other axes.

### Incomplete requests

Per [`/spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md), an incomplete referral must not be accepted as ready to book or silently assigned `routine` triage:

- `recommendation: 'accept'` requires `completenessPercent === 100` (all nine mandatory weighted fields recorded: primary indication, clinical question, body region, patient name, NHS number, date of birth, requesting clinician, referral date, and requested urgency). When any mandatory field is missing and suitability is not `limited`, the recommendation is `'query-referrer'` and `F-INCOMPLETE-REQUEST-001` (medium) names the missing items.
- Raised findings are preserved: `suitabilityBand === 'limited'` keeps `'redirect'` even when mandatory fields are missing, and red flags (`suspectedTesticularTorsion`, `suspectedAaa`, `suspectedDvt`) still auto-escalate `triageTier` to `'emergency'` or `'urgent'` even when `triage.urgency` is unanswered.
- When `triage.urgency` is unanswered and no red flag is present, `triageTier` and `targetTimeframe` are withheld (`''`, rule `R-TRIAGE-UNSPECIFIED`) rather than defaulting to `'routine'`.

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
| `front-end-with-html` | HTML + Lily (wizard + dashboard) |
| `front-end-with-svelte` | SvelteKit (wizard + dashboard) |
| `back-end-with-axum` | Rust + Axum JSON API |
| `back-end-with-axum-setup` | generated scaffold script |

Generated artefacts (XML, FHIR R5, Protocol Buffers, OpenAPI, Axum setup script) are never hand-edited; re-run the generators in [`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 6. Acceptance criteria

- `bin/test-form ultrasound-test-request` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check ultrasound-test-request` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `ultrasound-test-request.front-end-with-html.v1` (HTML)
  - `ultrasound-test-request.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form ultrasound-test-request
```
