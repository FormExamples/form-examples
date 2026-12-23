# Medical Language Speaking Assessment for English — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `medical-language-speaking-assessment-for-english`

## 1. Purpose

Clinical English-language speaking assessment for internationally educated healthcare professionals, modelled on the Occupational English Test (OET) Medicine speaking sub-test, using role-played patient scenarios and criterion-based scoring on linguistic and clinical communication indicators.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: OET Speaking Sub-test (Medicine profession), as a practice assessment. Only a formal OET sitting is evidence of English for registration ([`doc/safety-case-notes.md`](../doc/safety-case-notes.md)).
- **Engine**: `gradeOET` gives the scores and `detectAdditionalFlags` the flags. Both front-ends have the same engine and the same state shape.

### Ratings and scores

- Four linguistic criteria, each 0-6, rated once in **each** role-play. The mean of the two role-plays counts (0-24 in all).
- Five clinical communication indicators, each 0-3, rated once over both role-plays (0-15 in all).
- Raw total = linguistic + clinical (0-39). Scaled score = raw / 39 × 500, rounded.

OET publishes the criteria, their maximum marks and the grade bands, but not how raw marks become the 0-500 score. **The straight-line conversion is this form's own**, so the scaled score is an estimate, not an OET score. OET's speaking guide says that a grade B candidate has mostly 5 of 6 on the linguistic criteria and 2 of 3 on the clinical ones; that profile gives 30/39, 385, grade B here.

| Grade | Score | Meaning |
| --- | --- | --- |
| A | 450-500 | High-level professional proficiency |
| B | 350-440 | Good professional proficiency; the grade most UK regulators ask for |
| C+ | 300-340 | Functional proficiency; below the grade most UK regulators ask for |
| C | 200-290 | Lower functional proficiency; further practice needed |
| D | 100-190 | Limited; well below the functional threshold |
| E | 0-90 | Very limited; well below the functional threshold |

OET reports in steps of ten. A score here between two bands (341-349, for example) takes the lower grade.

### Unrated criteria

This follows [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md). An unrated criterion is not a zero, and one role-play does not stand in for the other. While any of the 13 ratings is missing:

- the totals that need it are null;
- the engine works out the best grade still possible. If that is A or B, the grade is withheld (`''`, shown as "Incomplete"). If it is lower, that grade is shown as provisional ("Grade C or lower");
- `FLAG-INCOMPLETE-001` names the missing ratings.

### Flags

| Flag | When | Priority |
| --- | --- | --- |
| `FLAG-GRADE-001` | Grade D or E | high |
| `FLAG-GRADE-002` | Grade C | high |
| `FLAG-GRADE-003` | Grade C+ | high |
| `FLAG-GRADE-004` | Score 330-359, near the B boundary: a second examiner should mark it | medium |
| `FLAG-INCOMPLETE-001` | A rating is missing | medium |
| `FLAG-LING-INT-001` | Intelligibility 0-2 in either role-play | high |
| `FLAG-LING-INT-002` | Intelligibility 3 | medium |
| `FLAG-LING-FLU-001` | Fluency 0-3 in either role-play | medium |
| `FLAG-LING-APP-001`, `FLAG-LING-GRM-001` | Appropriateness, or grammar, 0-2 in either role-play | medium |
| `FLAG-CLIN-<indicator>-0` | Indicator not demonstrated | high for information-gathering and information-giving, and for every indicator when either scenario is highly safety-critical; otherwise medium |
| `FLAG-CLIN-<indicator>-1`, `-2` | Indicator partly demonstrated, or satisfactory | medium, low |
| `FLAG-LING-LOW-<criterion>` | Mean of 3 or less although the grade is A or B | medium |
| `FLAG-RP-DIFF-<criterion>` | The two role-plays differ by 2 or more | low |
| `FLAG-NOTES-RP1`, `-RP2`, `-CLIN` | The examiner wrote notes | low |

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

- `bin/test-form medical-language-speaking-assessment-for-english` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check medical-language-speaking-assessment-for-english` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `medical-language-speaking-assessment-for-english.front-end-with-html.v1` (HTML)
  - `medical-language-speaking-assessment-for-english.front-end-with-svelte.<id>.v2` (SvelteKit; v2 since the state took the HTML form's shape)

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
bin/test-form medical-language-speaking-assessment-for-english
```
