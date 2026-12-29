# Substance Abuse Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `substance-abuse-assessment`

## 1. Purpose

Substance use disorder evaluation using AUDIT (Alcohol Use Disorders Identification Test) and DAST-10 (Drug Abuse Screening Test) with comprehensive biopsychosocial assessment.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instruments**: AUDIT (0-40) + DAST-10 (0-10)
- **AUDIT Categories**:
  - Low risk (0-7): Education on safe drinking
  - Hazardous (8-15): Simple advice and brief intervention
  - Harmful (16-19): Brief intervention and continued monitoring
  - Dependence likely (20-40): Referral to specialist for diagnostic evaluation and treatment
- **DAST-10 Categories**:
  - No problems (0): No intervention needed
  - Low level (1-2): Monitor and reassess
  - Moderate level (3-5): Further investigation and brief intervention
  - Substantial level (6-8): Intensive assessment and treatment
  - Severe level (9-10): Intensive assessment and treatment, referral to specialist
- **Combined Severity**: low, moderate, high, critical (active withdrawal/overdose risk)
- **Unanswered questions**: per [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md), a blank is never read as "Never" or "No".
  - A score is `null` until every item is answered; `auditMinimumScore` and `dastMinimumScore` hold the points so far. "Low risk" and "No problems" need every item. A higher band shows as soon as it is reached, marked "At least" while a blank could raise it.
  - Treat missing, null or empty imported questionnaire items as unanswered
    before applying interview skips. DAST-10 requires an explicit yes or no.
    Unanswered non-questionnaire items include null and absent properties.
  - AUDIT skips, as in the WHO interview version: when Q1 is "Never", Q2 to Q8 count as 0; when Q2 and Q3 both score 0, Q4 to Q8 count as 0. Q9 and Q10 are always needed.
  - The combined severity is the worst fired rule. `low` is withheld (`''`, shown as "Incomplete") until AUDIT, DAST-10 and the other questions that have a rule are answered.
  - Ask separately about past and current suicidal thoughts in both wizards.
    The grade 4 rule needs an explicit current answer even after “No” for past
    thoughts. A current “Yes” always raises the existing critical finding and
    high-priority flag. Neither questionnaire subscore changes as a result.
    This is a completeness rule for this example. The combined substance use
    band does not predict suicide or self-harm.
  - The medium-priority flag `FLAG-INCOMPLETE-001` names what is unanswered.
- **Sources**: Babor et al., [*AUDIT: Guidelines for Use in Primary Care*](https://www.who.int/publications/i/item/WHO-MSD-MSB-01.6a), 2nd edition, WHO 2001 (bands 0-7, 8-15, 16-19, 20-40); AUDIT interview version with its skip instructions, [reproduced by bpac NZ](https://bpac.org.nz/magazine/2010/june/docs/addiction_all_screening_tools_web.pdf); [DAST-10](https://cd.trihealth.com/-/media/trihealth/documents/institutes-and-services/alcohol-and-drug-treatment/early-detection/dast-test.pdf) with item 3 reversed and bands 0, 1-2, 3-5, 6-8, 9-10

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

- `bin/test-form substance-abuse-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check substance-abuse-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `substance-abuse-assessment.front-end-with-html.v1` (HTML)
  - `substance-abuse-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form substance-abuse-assessment
```
