# Post-Operative Report — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `post-operative-report`

## 1. Purpose

Structured post-operative (operation note) report documenting the procedure, intra-operative findings, anaesthesia summary, specimens and implants, immediate recovery status, complications, and onward plan, with complication grading by the Clavien-Dindo classification.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Clavien-Dindo Classification of Surgical Complications
- **Range**: Grade 0 through Grade V
- **Categories**:
  - Grade 0: No complication
  - Grade I: Any deviation from normal course without pharmacologic, surgical, endoscopic or radiologic intervention
  - Grade II: Pharmacological treatment required (incl. blood transfusion, TPN)
  - Grade IIIa: Intervention required, without general anaesthesia
  - Grade IIIb: Intervention required, with general anaesthesia
  - Grade IVa: Life-threatening, single-organ dysfunction
  - Grade IVb: Life-threatening, multi-organ dysfunction
  - Grade V: Death of the patient
- **Source**: Dindo, Demartines and Clavien, *Ann Surg* 2004;240:205-213
  (PMID 15273542). The published classification starts at Grade I. "Grade 0" is this
  form's own label for "no complication".
- **Overall grade**: the worst grade of the graded complications.

### Unanswered questions

Grade 0 reassures, so it is given only when someone has answered that no complication
occurred (see [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)).
The assessment is incomplete while "Did any complications occur?" is unanswered, or the
answer is yes and there is no complication listed, or a listed one has no grade. Then:

- with nothing graded, `overallGrade` is `''`, shown as "Incomplete";
- with something graded, the worst grade so far is given with `provisional: true` and
  shown as "At least", for example "At least Grade II". Grade V cannot rise, so it is
  never provisional;
- `FLAG-INCOMPLETE-001` (medium) says what is missing.

When the answer is no, listed rows without a grade are ignored, but a graded one still
counts, so a recorded complication is never lost.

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

- `bin/test-form post-operative-report` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check post-operative-report` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `post-operative-report.front-end-with-html.v1` (HTML)
  - `post-operative-report.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form post-operative-report
```
