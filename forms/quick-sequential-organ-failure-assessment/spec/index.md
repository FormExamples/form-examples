# Quick Sequential Organ Failure Assessment (qSOFA) — specification

This file is the **living domain spec** for this form. It captures the contract
each implementation (SQL schema, generated representations, front-ends, and Rust
back-end) must satisfy. Treat it as the source of truth for behaviour — update
the spec before changing code.

Slug: `quick-sequential-organ-failure-assessment`

## 1. Purpose

A bedside sepsis-risk screen for adults with suspected or confirmed infection.
It records three objective criteria (respiratory rate, mentation, systolic blood
pressure), scores each 0 or 1, and produces a total qSOFA score of 0–3 with a
risk band. A score of **≥ 2** is a positive screen that prompts escalation (full
SOFA, sepsis workup, senior review). It is not a diagnostic test for sepsis.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, two consolidated front-ends
(`front-end-with-html`, `front-end-with-svelte`), the Rust Axum JSON-API crate,
and the generated representations (XML, FHIR R5, protobuf, OpenAPI). Out of
scope: hosted deployment, authentication, multi-tenancy, paediatric scoring.

## 3. Data model

A single logical assessment record. Fields default to `''` (text/enum) or `null`
(numeric/date/time) when unanswered.

**Context and identification.**

| Field | Type | Notes |
| --- | --- | --- |
| `clinicianName` | text | assessing clinician |
| `clinicianRole` | enum | doctor / nurse / paramedic / other |
| `assessedAt` | timestamp | date and time of assessment |
| `careSetting` | enum | emergency-department / ward / pre-hospital / other |
| `suspectedSource` | text | suspected or confirmed infection source |
| `patientIdentifier` | text | local identifier |
| `ageBand` | enum | adult age band |
| `sex` | enum | patient sex |

**Criterion inputs.**

| Field | Type | Criterion |
| --- | --- | --- |
| `respiratoryRate` | numeric (breaths/min) | 1 — respiratory rate |
| `glasgowComaScale` | numeric (3–15) | 2 — mentation |
| `mentationAltered` | enum (yes/no) | 2 — mentation (fallback when GCS unavailable) |
| `systolicBloodPressure` | numeric (mmHg) | 3 — systolic BP |

**Derived (never stored as input).** `respiratoryRatePoint`, `mentationPoint`,
`systolicBloodPressurePoint`, `qsofaScore`, `riskBand`, `firedCriteria[]`,
`flaggedIssues[]`.

## 4. Grading algorithm

Pure function, no I/O. Each criterion contributes 0 or 1:

```
respiratoryRatePoint      = respiratoryRate      != null && respiratoryRate      >= 22  ? 1 : 0
mentationPoint            = (glasgowComaScale != null && glasgowComaScale < 15)
                            || mentationAltered == 'yes'                                 ? 1 : 0
systolicBloodPressurePoint = systolicBloodPressure != null && systolicBloodPressure <= 100 ? 1 : 0

qsofaScore = respiratoryRatePoint + mentationPoint + systolicBloodPressurePoint   // 0..3
riskBand   = qsofaScore >= 2 ? 'higher' : 'lower'
```

- **Source.** Singer M et al., "The Third International Consensus Definitions for
  Sepsis and Septic Shock (Sepsis-3)", *JAMA* 2016;315:801–810
  (<https://jamanetwork.com/journals/jama/fullarticle/2492881>): respiratory rate
  22/min or more, altered mentation (Glasgow Coma Scale below 15), systolic blood
  pressure 100 mmHg or less; positive at 2 or more criteria.
- **Incomplete assessments.** A criterion with no recorded observation has no
  point (`null`, shown "—"), not 0. Mentation is recorded when either a GCS or the
  altered-mentation answer is given. While any criterion is missing, a score below
  2 is withheld: `qsofaScore = null`, `riskBand = ''`, `thresholdMet = ''`, shown
  "Incomplete", because the score so far cannot rule out a positive screen. Two
  positive criteria already make the screen positive, so that result is given as
  provisional ("At least 2"). `complete` is false in both cases, a flag names the
  missing criteria, and the other flags do not wait. See
  [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md).
- `mentationAltered == 'yes'` scores the mentation point even when GCS is null,
  so the criterion works at the bedside without a formal GCS.

## 5. Flagged issues (red flags)

Emitted independently of the total, each with a priority:

- **Sepsis escalation** (high) — `qsofaScore >= 2`: positive screen; escalate to
  full SOFA + sepsis workup + senior review.
- **Hypotension** (high) — `systolicBloodPressure <= 100`: systolic BP at or
  below threshold; risk of shock.
- **Altered mentation** (high) — `glasgowComaScale < 15` or
  `mentationAltered == 'yes'`: new confusion / reduced consciousness.
- **Tachypnoea** (medium) — `respiratoryRate >= 22`: raised respiratory rate.
- **Incomplete assessment** (low) — any of the three criterion inputs missing:
  names them; a negative screen is withheld until they are recorded.

## 6. Inputs and outputs

**Input.** A typed assessment object whose shape mirrors the SQL schema in
`sql/`. Unanswered text/enum fields default to `''`; unanswered numeric, date,
and time fields default to `null`.

**Output.** A grading object emitted by the engine:

```ts
{
  respiratoryRatePoint: 0 | 1 | null;        // null: not recorded
  mentationPoint: 0 | 1 | null;
  systolicBloodPressurePoint: 0 | 1 | null;
  qsofaScore: 0 | 1 | 2 | 3 | null;          // null while the band is withheld
  riskBand: 'lower' | 'higher' | '';         // '' = withheld, "Incomplete"
  thresholdMet: 'yes' | 'no' | '';
  complete: boolean;                         // false: any score given is a lower bound
  firedCriteria: FiredCriterion[];
  flaggedIssues: FlaggedIssue[];
}
```

Rendered as HTML in the browser and convertible to FHIR R5 Bundle, XML, JSON,
CSV, or TSV.

## 7. Artefacts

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

Generated artefacts are never hand-edited; re-run the generators in
[`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 8. Acceptance criteria

- `bin/test-form quick-sequential-organ-failure-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested, covering
  each threshold boundary (RR 21/22, GCS 14/15, SBP 100/101) and every total
  0–3.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md)) and
  pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).

## 9. Compliance

Inherits the monorepo compliance baseline: MDCG 2019-11 Rev.1 (EU MDR/IVDR),
UK Medical Devices Regulations 2002, ISO/IEC/IEEE 26514:2022, UK MHRA Software
and AI as a Medical Device. Form-specific classification is recorded in
[`index.md`](../index.md) and [`AGENTS.md`](../AGENTS.md) where it differs from
the baseline.

## 10. References

- [`index.md`](../index.md) — form description and scoring details
- [`AGENTS.md`](../AGENTS.md) — agent instructions
- [`plan.md`](../plan.md) — implementation roadmap
- [`tasks.md`](../tasks.md) — task tracking
- [`/spec.md`](../../../spec.md) — system-level specification
- [`/AGENTS.md`](../../../AGENTS.md) — cross-cutting agent instructions

## 11. Verify

```sh
bin/test-form quick-sequential-organ-failure-assessment
```
