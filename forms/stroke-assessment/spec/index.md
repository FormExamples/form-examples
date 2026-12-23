# Stroke Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `stroke-assessment`

## 1. Purpose

Acute stroke evaluation using the NIHSS (National Institutes of Health Stroke Scale) with symptom onset timing, consciousness, motor/sensory examination, and risk factors.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: NIHSS (National Institutes of Health Stroke Scale)
- **Range**: 0-42
- **Categories**: 0 = No stroke symptoms, 1-4 = Minor, 5-15 = Moderate, 16-20 = Moderate to severe, 21-42 = Severe

- **Total**: the sum of the fifteen items. An item that is not answered adds nothing and is
  named in `missingItems`.
- **Missing items** ([`/spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)):
  a missing item can only raise the total. With any missing, a total above 0 is shown as
  "at least"; a total of 0 is withheld (`nihssScore` is `null`); and a category below
  moderate is withheld (`nihssCategoryLabel` is `''`). Withheld values are shown as
  "Incomplete".
- **Untestable items**: limb ataxia is 0 when there is significant weakness or the patient
  cannot follow commands. The NIHSS also allows "untestable" for a motor or ataxia item after
  amputation or joint fusion, and for dysarthria when intubated. This form has no such answer:
  leave the item blank, and the total is shown as "at least".
- **Reference case**, worked by hand: LOC 1, questions 1, commands 0, gaze 1, visual 1,
  facial 2, left arm 2, right arm 0, left leg 2, right leg 0, ataxia 0, sensory 2,
  language 1, dysarthria 1, extinction 1 = 15, moderate stroke.

### Thrombolysis window

The window is 4.5 hours, counted from when the patient was **last known to be well**
([`doc/scoring-rules.md`](../doc/scoring-rules.md)). The recorded onset can be later, when
somebody first noticed. The engine uses the earlier of `lastKnownWell` and `onsetTime`; a
blank, unreadable or future time is not used.

| Times | Flag (all high priority) |
| --- | --- |
| Earlier time 0 to 4.5 hours ago | `FLAG-THROMBOLYSIS-001`; if last known well is blank, it asks whether the onset was witnessed |
| Onset 4.5 hours ago or less, last known well earlier than that | `FLAG-LAST-WELL-001`: outside the window |
| No usable time | `FLAG-TIME-001`: the window cannot be judged |
| Both more than 4.5 hours ago | none |

### Other flags

High: sudden onset, NIHSS above 15, LOC 2 or more, language 2 or more, both sides' limbs 2 or
more, atrial fibrillation, anticoagulant use, each anaphylaxis history. Medium: previous
stroke, hypertension, diabetes, smoking, antiplatelet use, any allergy, NIHSS items missing
(`FLAG-INCOMPLETE-001`). Low: hyperlipidaemia.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (9 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

**Outputs.** A grading object emitted by the engine: scoring result (per the instrument named in §3), `complete`, `missingItems[]`, `firedRules[]`, `additionalFlags[]`, and a clinical / administrative report. Rendered as HTML in the browser, exported as PDF via the SvelteKit endpoint, and convertible to FHIR R5 Bundle, XML, JSON, CSV, or TSV.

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

- `bin/test-form stroke-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check stroke-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `stroke-assessment.front-end-with-html.v1` (HTML)
  - `stroke-assessment.front-end-with-svelte.v1` (SvelteKit)

## 7. Compliance

Inherits the monorepo compliance baseline: MDCG 2019-11 Rev.1 (EU MDR), UK Medical Devices Regulations 2002, ISO/IEC/IEEE 26514:2022, UK MHRA Software and AI as a Medical Device. Form-specific classification (e.g. Class IIa where output drives clinical decisions) is recorded in [`index.md`](../index.md) and [`AGENTS.md`](../AGENTS.md) where it differs from the baseline.

## 8. References

- Item scores, severity bands and the limb-ataxia rule checked against
  <https://en.wikipedia.org/wiki/National_Institutes_of_Health_Stroke_Scale>; the untestable
  rules are in the [NINDS booklet](https://www.ninds.nih.gov/sites/default/files/migrate-documents/nih_stroke_scale_booklet_508c.pdf).
- NICE TA264, *Alteplase for treating acute ischaemic stroke*: treatment started within
  4.5 hours of onset; National Clinical Guideline for Stroke (2023) for onset that was not
  witnessed: <https://www.strokeguideline.org/chapter/acute-care/>.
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
bin/test-form stroke-assessment
```
