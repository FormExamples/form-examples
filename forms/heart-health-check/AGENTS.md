# Heart Health Check

NHS Heart Health Check: a structured record of cardiovascular risk factors and the QRISK3 inputs, with clinical findings and safety flags. It does not calculate a 10-year risk or a heart age; the QRISK3 calculator is at <https://qrisk.org>.

## Directory structure

- ./index.md - Project overview and documentation
- ./AGENTS.md - Agent instructions (this file, referenced by CLAUDE.md)
- ./plan.md - Development roadmap
- ./tasks.md - Task tracking
- ./doc/ - Additional documentation
- ./front-end-with-html/ - single-page HTML wizard (index.html) + dashboard (dashboard.html)
- ./front-end-with-svelte/ - SvelteKit single-page wizard + dashboard (SVAR DataGrid)
- ./back-end-with-axum/ - Rust axum + axa + sqlx JSON API back-end
- ./sql/ - PostgreSQL schema migrations (15 files)

## Scoring system

- **Instrument**: none calculated. The NHS Health Check uses QRISK3, which is licensed software of ClinRisk Ltd. The form holds no QRISK3 coefficients and no substitute formula.
- **Withheld**: the 10-year risk percentage, the risk category, and the heart age. The form gives no statin advice.
- **Input status**: inputs complete, incomplete, or QRISK3 not valid (age outside 25–84)
- **Findings and flags**: based on the recorded answers alone
- Do not add QRISK3 coefficients or a substitute formula
- **Engine files**: `types.ts`, `qrisk3-inputs.ts`, `risk-grader.ts`, `risk-rules.ts`, `flagged-issues.ts`, `utils.ts`

## Assessment steps (10 total)

1. Patient Information - `Step1PatientInformation.svelte`
2. Demographics & Ethnicity - `Step2DemographicsEthnicity.svelte`
3. Blood Pressure - `Step3BloodPressure.svelte`
4. Cholesterol - `Step4Cholesterol.svelte`
5. Medical Conditions - `Step5MedicalConditions.svelte`
6. Family History - `Step6FamilyHistory.svelte`
7. Smoking & Alcohol - `Step7SmokingAlcohol.svelte`
8. Physical Activity & Diet - `Step8PhysicalActivityDiet.svelte`
9. Body Measurements - `Step9BodyMeasurements.svelte`
10. Review & Calculate - `Step10ReviewCalculate.svelte`

## 17 HHC findings

HHC-001, HHC-006, and HHC-015 are retired: they needed a risk percentage or heart age.

**High risk (HHC-002–005):** Type 1 diabetes age 40+, systolic BP >=180, CKD with diabetes, three or more major risk factors

**Medium risk (HHC-007–014):** Current smoker, type 2 diabetes, atrial fibrillation, systolic BP 140–179, TC/HDL ratio >=6, CKD stage 3+, BMI >=30, family CVD under 60

**Low risk / positive (HHC-016–020):** Non-smoker, normal BP (<120/80) without treatment, optimal TC/HDL ratio (<4), physically active (150+ min/week), normal BMI (18.5–24.9)

## 12 additional flags

FLAG-AGE-001 (eligibility), FLAG-INCOMPLETE-001 (missing QRISK3 inputs), FLAG-BP-001/002 (hypertension), FLAG-CHOL-001 (dyslipidaemia), FLAG-DM-001 (diabetes management), FLAG-CKD-001 (renal), FLAG-SMOKE-001 (heavy smoker), FLAG-AF-001 (anticoagulation), FLAG-BMI-001 (morbid obesity), FLAG-AUDIT-001 (alcohol), FLAG-INACT-001 (sedentary)

Sorted by priority: high > medium > low.

## Patient form architecture

- SvelteKit 2.x with Svelte 5 runes ($state, $derived, $bindable, $props, $effect)
- Tailwind CSS 4 with @import 'tailwindcss' and @theme for custom colours
- Multi-step wizard with StepNavigation and ProgressBar components
- Pure scoring engine with no side effects
- Class-based reactive store (assessment.svelte.ts)
- Vitest unit tests for grading logic

## Dashboard

- SVAR DataGrid (@svar-ui/svelte-grid) with Willow theme
- Sortable columns and dropdown filters
- Backend API client with sample data fallback

## Backend

- Rust edition 2024 with Axum 0.16 framework
- axum 0.8 web framework
- sqlx 1.1 with PostgreSQL
- Engine types mirror TypeScript with serde(rename_all = "camelCase")

## Conventions

- Empty string '' for unanswered text fields
- null for unanswered numeric fields
- camelCase property names in TypeScript/JavaScript
- snake_case column names in PostgreSQL
- Step components named StepNName.svelte (1-indexed)
- UI components in src/lib/components/ui/

## Compliance

- MDCG 2019-11 Rev.1 (EU MDR Software Classification)
- UK Medical Devices Regulations 2002
- ISO/IEC/IEEE 26514:2022
