# Endometriosis Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `endometriosis-assessment`

## 1. Purpose

Endometriosis evaluation using revised ASRM (American Society for Reproductive Medicine) staging and EHP-30 quality of life scoring, with comprehensive pelvic pain profiling and fertility assessment.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Revised ASRM Staging + EHP-30 Quality of Life
- **Range**: ASRM Stage I-IV (points-based), EHP-30 0-100 per domain
- **Categories**:
  - Stage I (Minimal): 1-5 points
  - Stage II (Mild): 6-15 points
  - Stage III (Moderate): 16-40 points
  - Stage IV (Severe): >40 points
- **Stage.** The revised ASRM stage is scored from what is seen at surgery
  ([ASRM, 1997](https://pubmed.ncbi.nlm.nih.gov/9130884/)), so the engine reports only the
  stage recorded there. It is `null`, shown as "Not staged", when none is recorded. No
  stage or points are derived from symptoms.
- **EHP-30.** Each of the five core domains has its own 0-100 score
  ([Jones et al., 2001](https://doi.org/10.1016/s0029-7844(01)01433-8)); the EHP-30 has no
  total. `ehp30Score` is this form's mean of the five domains, and is `null` until all five
  are entered.
- **Severity** is a band of this form, not part of either instrument. The first match wins:
  - Critical: a grade 4 rule, rule grades above 40 in total, or stage IV
  - Severe: a grade 3 rule, rule grades above 15 in total, stage III, or EHP-30 mean above 75
  - Moderate: a grade 2 rule, rule grades above 5 in total, stage II, or EHP-30 mean above 50
  - Mild: none of these, with every required answer given

**Incomplete assessments.** Per [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md), an unanswered item is not a normal answer. The required
answers are those evaluated by the scoring rules (`missingSeverityAnswers` in
`endo-rules`): cycle regularity, and period pain, flow and days off work unless
periods are absent; pelvic pain, dyspareunia and dyschezia; gastrointestinal
symptoms (bloating, cyclical bloating when bloating is present, alternating bowel
habit, rectal bleeding, and bowel obstruction symptoms) unless GI symptoms are
explicitly absent; urinary symptoms (dysuria, haematuria, and urinary obstruction
symptoms) unless urinary symptoms are explicitly absent; fertility; opioid and
hormonal treatment (including combined pill effectiveness when tried); previous
surgery; the EHP-30 domains; and work, sleep and mental health impact.
Follow-up questions are required only when they apply. An AMH result and the stage at
surgery are optional. While an answer is missing, "mild" is withheld (`''`, shown as
"Incomplete") and a moderate or severe band is marked "at least" (`provisional`). The
low-priority flag `FLAG-INCOMPLETE-001` names the missing answers.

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
| `front-end-with-svelte` | SvelteKit + Lily (wizard + dashboard) |
| `back-end-with-axum` | Rust + Axum JSON API |
| `back-end-with-axum-setup` | generated scaffold script |

Generated artefacts (XML, FHIR R5, Protocol Buffers, OpenAPI, Axum setup script) are never hand-edited; re-run the generators in [`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 6. Acceptance criteria

- `bin/test-form endometriosis-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check endometriosis-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `endometriosis-assessment.front-end-with-html.v1` (HTML)
  - `endometriosis-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form endometriosis-assessment
```
