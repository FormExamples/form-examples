# QRISK3 Cardiovascular Disease Risk Score — specification

This file is the **living domain spec** for this form. It captures the contract
each implementation (SQL schema, generated representations, front-ends, and Rust
back-end) must satisfy. Treat it as the source of truth for behaviour — update
the spec before changing code.

Slug: `qrisk3-cardiovascular-disease-risk-score`

## 1. Purpose

A record of the QRISK3 inputs for UK primary care. It collects demographic,
lifestyle, comorbidity, and measurement inputs, checks that QRISK3 is valid for the
patient, lists what is missing, and raises safety flags. **It does not calculate a
QRISK3 result**: it shows no percentage, no risk band, no heart age, and no statin
advice, and it points to the QRISK3 calculator at <https://qrisk.org>.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, two consolidated front-ends
(`front-end-with-html`, `front-end-with-svelte`), the Rust Axum JSON-API crate
(including the connected dashboard pilot endpoint
`GET /api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments`, JSON
Merge Patch updates on `PATCH`, optional bearer-token authentication and
record-level authorization, and append-only metadata-only audit logging), and
the generated representations (XML, FHIR R5, protobuf, OpenAPI). Out of scope:
hosted deployment, multi-tenancy, secondary-prevention scoring, and patients
outside the 25–84 age range.

## 2a. Connected API pilot contract

- **Dashboard endpoint.** `GET /api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments`
  (documented in `openapi/hand/routes.yaml`) joins active QRISK3 assessments with
  their patient records and active grade flags, computes `inputStatus`
  (`not-eligible`, `incomplete`, or `complete`) from the stored inputs, excludes
  soft-deleted rows, supports cursor pagination (`limit`, `cursor`), and returns
  `{ items, total }`.
- **Dashboard front-end behaviour.** `front-end-with-html/dashboard.html` loads
  from `GET /api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments`.
  An empty database renders zero rows with an empty-database notice. A failed
  request renders an error banner with a **Retry** button and an explicit
  **Load sample data (demo mode)** toggle; it never silently substitutes sample
  rows.
- **PATCH merge semantics.** Every `PATCH /api/qrisk3-cardiovascular-disease-risk-score/<resource>/{id}`
  route merges onto the stored row: omitted fields keep their stored values,
  explicit `null` clears nullable columns, and explicit `null` on a non-nullable
  column returns `422 Unprocessable Entity`.
- **Access control and audit trail.** When `API_AUTH_TOKENS` is configured (or
  in production-like environments), every domain route requires
  `Authorization: Bearer <token>`, enforces role and patient-scoped record-level
  authorization (`clinician`/`admin` vs `patient:<uuid>`), writes metadata-only
  entries to `audit_logs`, and never logs clinical payloads.

## 3. Data model

A single logical assessment record. Fields default to `''` (text/enum) or `null`
(numeric/date/time) when unanswered.

**Context and identification.**

| Field | Type | Notes |
| --- | --- | --- |
| `clinicianName` | text | assessing clinician |
| `clinicianRole` | enum | gp / nurse / pharmacist / other |
| `assessedAt` | timestamp | date and time of assessment |
| `careSetting` | enum | general-practice / pharmacy / nhs-health-check / other |
| `patientIdentifier` | text | local identifier |

**Model inputs.**

| Field | Type | Notes |
| --- | --- | --- |
| `age` | numeric (years) | valid 25–84 |
| `sex` | enum | female / male (sex-specific model) |
| `ethnicity` | enum | nine-category QRISK3 ethnicity |
| `townsendScore` | numeric | deprivation score from postcode; optional |
| `smokingStatus` | enum | non / ex / light / moderate / heavy |
| `bodyMassIndex` | numeric (kg/m²) | may be derived from height and weight |
| `diabetesStatus` | enum | none / type1 / type2 |
| `cholesterolHdlRatio` | numeric | total-cholesterol : HDL ratio |
| `systolicBloodPressure` | numeric (mmHg) | mean systolic BP |
| `systolicBloodPressureSd` | numeric (mmHg) | SBP standard deviation (visit-to-visit variability) |
| `onBloodPressureTreatment` | enum (yes/no) | antihypertensive treatment |
| `familyHistoryChd` | enum (yes/no) | first-degree relative CHD < 60 |
| `atrialFibrillation` | enum (yes/no) | |
| `chronicKidneyDiseaseStage` | enum | none / stage3 / stage4 / stage5 |
| `migraine` | enum (yes/no) | |
| `rheumatoidArthritis` | enum (yes/no) | |
| `systemicLupusErythematosus` | enum (yes/no) | |
| `severeMentalIllness` | enum (yes/no) | |
| `erectileDysfunction` | enum (yes/no) | men only; ignored for female model |
| `onAtypicalAntipsychotics` | enum (yes/no) | |
| `onCorticosteroids` | enum (yes/no) | regular oral corticosteroids |

**Eligibility flags (not model inputs).** `hasEstablishedCvd`,
`hasFamilialHypercholesterolaemia` — either being `yes` makes QRISK3
inappropriate (see §5).

**Derived (never stored as input).** `inputStatus`, `eligibilityReasons[]`,
`missingItems[]`, `inputs[]`, `flaggedIssues[]`.

## 4. Grading (no risk is calculated)

QRISK3 is licensed software of ClinRisk Ltd. The form holds none of its
coefficients, and must not hold a substitute formula: its number would not be a
QRISK3 risk. Until the maintainer decides on the licence, the engine is a pure
function, no I/O, that does this:

1. **Eligibility.** `eligibilityReasons` lists established CVD, familial
   hypercholesterolaemia, age below 25, and age above 84.
2. **Completeness.** `missingItems` names each unanswered eligibility question and
   QRISK3 input. Townsend score and systolic BP SD are optional. Erectile
   dysfunction is needed only for men.
3. **Input status.** `not-eligible` when there is an eligibility reason; otherwise
   `incomplete` when an item is missing; otherwise `complete`.
4. **Recorded inputs.** Each QRISK3 input in words, `''` when unanswered, shown as
   "Not recorded".
5. **Withheld.** `tenYearRiskPercent`, `heartAge`, and `linearPredictor` are always
   `null`, and `riskBand` is always `''`. The UIs show "Not calculated by this
   form".

## 5. Flagged issues (red flags)

Each flag rests on the recorded inputs alone and has a priority. No flag gives
treatment advice, and statin advice never appears.

- **Not eligible** (high) — `hasEstablishedCvd == 'yes'` or
  `hasFamilialHypercholesterolaemia == 'yes'` or `age < 25` or `age > 84`: QRISK3
  is not valid; assess by the appropriate pathway instead.
- **Missing cholesterol ratio** (medium) — `cholesterolHdlRatio == null`: obtain a
  lipid profile.
- **Incomplete assessment** (medium) — any item of `missingItems`, unless the
  patient is not eligible: names what QRISK3 still needs.
- **Severe hypertension** (medium) — `systolicBloodPressure >= 180`: review blood
  pressure independently of the CVD score.

## 6. Inputs and outputs

**Input.** A typed assessment object whose shape mirrors the SQL schema in
`sql/`. Unanswered text/enum fields default to `''`; unanswered numeric, date,
and time fields default to `null`.

**Output.** A grading object emitted by the engine:

```ts
{
  tenYearRiskPercent: null;     // always withheld
  riskBand: '';                 // always withheld
  heartAge: null;               // always withheld
  linearPredictor: null;        // always withheld
  inputStatus: 'incomplete' | 'complete' | 'not-eligible';
  eligibilityReasons: string[];
  missingItems: string[];
  inputs: { id: string; factor: string; value: string }[];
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

- `bin/test-form qrisk3-cardiovascular-disease-risk-score` exits cleanly.
- The engine is pure (no side effects, no I/O) and unit-tested, covering the withheld
  result, the absence of statin advice, completeness, and the eligibility guards
  (age 24/25/84/85, established CVD, FH).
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
bin/test-form qrisk3-cardiovascular-disease-risk-score
```
