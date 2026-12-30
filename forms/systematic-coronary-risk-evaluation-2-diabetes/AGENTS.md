# SCORE2-Diabetes

SCORE2-Diabetes estimates the 10-year risk of fatal and non-fatal cardiovascular disease in people with type 2 diabetes, aged 40-79, who have no cardiovascular disease. It extends SCORE2 with age at diagnosis, HbA1c, and eGFR, and is recalibrated to four European risk regions. Reference: <https://doi.org/10.1093/eurheartj/ehad260>.

## Directory structure

- ./index.md - Project overview and documentation
- ./AGENTS.md - Agent instructions (this file, referenced by CLAUDE.md)
- ./plan.md - Development roadmap
- ./tasks.md - Task tracking
- ./front-end-with-svelte/ - SvelteKit single-page wizard + dashboard (SVAR DataGrid)
- ./back-end-with-axum/ - Full-stack Rust backend

## Scoring system

- **Instrument**: SCORE2-Diabetes (Eur Heart J 2023;44:2544-2556), with the published coefficients
- **Range**: 10-year risk of fatal and non-fatal cardiovascular disease as a percentage (0.0-100.0%)
- **Categories** (ESC 2023 guideline on cardiovascular disease in diabetes; the same at every age):
  - Low: < 5 %
  - Moderate: 5 - < 10 %
  - High: 10 - < 20 %
  - Very high: ≥ 20 %, or established cardiovascular disease, or severe target-organ damage
- **Withheld**: no percentage while an input is unanswered or when the score does not apply
- **Engine files**: `types.ts`, `score2-diabetes.ts` (the equation and categories), `risk-grader.ts`, `risk-rules.ts` (findings), `flagged-issues.ts`, `utils.ts`
- **Test file**: `risk-grader.test.ts`

## Assessment steps (10 total)

1. Patient Demographics - `Step1PatientDemographics.svelte`
2. Diabetes History - `Step2DiabetesHistory.svelte`
3. Cardiovascular History - `Step3CardiovascularHistory.svelte`
4. Blood Pressure - `Step4BloodPressure.svelte`
5. Lipid Profile - `Step5LipidProfile.svelte`
6. Renal Function - `Step6RenalFunction.svelte`
7. Lifestyle Factors - `Step7LifestyleFactors.svelte`
8. Current Medications - `Step8CurrentMedications.svelte`
9. Complications Screening - `Step9ComplicationsScreening.svelte`
10. Risk Assessment Summary - `Step10RiskAssessmentSummary.svelte`

## Patient form architecture

- SvelteKit 2.x with Svelte 5 runes ($state, $derived, $bindable, $props, $effect)
- Tailwind CSS 4 with @import 'tailwindcss' and @theme for custom colours
- Multi-step wizard with StepNavigation and ProgressBar components
- Pure scoring engine with no side effects
- Class-based reactive store (assessment.svelte.ts)
- PDF report generation in the browser (`src/lib/report/pdf-client.ts`)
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
- camelCase property names in TypeScript
- Step components named StepNName.svelte (1-indexed)
- UI components in src/lib/components/ui/

## Compliance

- MDCG 2019-11 Rev.1 (EU MDR Software Classification)
- UK Medical Devices Regulations 2002
- ISO/IEC/IEEE 26514:2022
- ESC 2023 SCORE2-Diabetes risk chart
