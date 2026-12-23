# Genetics Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `genetics-assessment`

## 1. Purpose

Clinical genetics assessment capturing proband medical history, detailed three-generation family pedigree, ancestry, and targeted risk scoring (e.g. Manchester Score for BRCA, Bethesda criteria for Lynch syndrome) to stratify genetic risk and guide testing and referral.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Clinical Genetics Risk Assessment (aligned to NICE CG164 / NCCN / Manchester Score)
- **Range**: Low / Moderate / High genetic risk
- **Categories**:
  - Low: No referral criteria met; reassurance and family history review
  - Moderate: Family history meets risk thresholds requiring specialist genetics input (e.g. Manchester Score 10-15)
  - High: Family history meets testing thresholds (e.g. Manchester Score ≥ 15, known pathogenic variant, early-onset cancers)

**Level.** The risk level is the highest severity of any fired rule. The Manchester score
uses the published combined BRCA1 and BRCA2 points (see
[`doc/scoring-rules.md`](../doc/scoring-rules.md)). It is a lower bound, because the form
does not ask for breast cancer from age 50, or ovarian or prostate cancer from age 60.

**Incomplete assessments.** Per [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md), an unanswered item is not a normal answer. "Low" needs
every answer in `missingRiskAnswers` (the rules module): personal cancer history and
multiple primaries, whether each parent, grandparent and listed relative has had cancer,
with the type and age of each cancer, Ashkenazi Jewish ancestry, all twelve Manchester counts
(0 when there is none) and all five Revised Bethesda criteria. "Unknown" is an accepted
answer for a relative. PREMM5 and Tyrer-Cuzick come from external tools and are optional. An
empty list of siblings, children, aunts, uncles or cousins cannot be told from an
unanswered one, so it is not reported.

While an answer is missing, "low" is withheld (`''`, shown as "Incomplete") and "moderate" is
marked "at least" (`provisional`). `manchesterScore` and `bethesdaMet` are `null` until
their own inputs are complete; `manchesterMinimum` and `bethesdaMinimum` hold the result so
far, and rules and flags use them. The low-priority flag `FLAG-INCOMPLETE-001` names the
missing answers.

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

- `bin/test-form genetics-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check genetics-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `genetics-assessment.front-end-with-html.v1` (HTML)
  - `genetics-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form genetics-assessment
```
