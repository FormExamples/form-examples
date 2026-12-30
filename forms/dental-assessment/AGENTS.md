# Dental Assessment

Oral health evaluation using the DMFT (Decayed, Missing, Filled Teeth) Index with periodontal and radiographic assessment.

## Directory structure

- ./index.md - Project overview and documentation
- ./AGENTS.md - Agent instructions (this file, referenced by CLAUDE.md)
- ./plan.md - Development roadmap
- ./tasks.md - Task tracking
- ./front-end-with-svelte/ - SvelteKit single-page wizard + dashboard (SVAR DataGrid)
- ./back-end-with-axum/ - Back-end JSON API; Rust + axum + axa + sqlx

## Scoring system

- **Instrument**: DMFT (Decayed, Missing, Filled Teeth) Index
- **Range**: 0-28 (permanent teeth, third molars excluded)
- **Counts**:
  - D: Number of decayed teeth
  - M: Number of teeth missing because of caries
  - F: Number of filled teeth
  - Total DMFT: Sum of D + M + F
- **Caries-experience groups**: caries-free 0, very low 1-5, low 6-10, moderate
  11-15, high 16-20, very high 21-28. These are this form's own. The WHO levels
  apply to the mean DMFT of a population, not to one patient. DMFT measures past
  and present caries, not the risk of new caries
- **Engine files**: `types.ts`, `dmft-grader.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `dmft-grader.test.ts`

## Assessment steps (9 total)

1. Demographics - `Step1Demographics.svelte`
2. Chief Complaint - `Step2ChiefComplaint.svelte`
3. Dental History - `Step3DentalHistory.svelte`
4. DMFT Assessment - `Step4DmftAssessment.svelte`
5. Periodontal Assessment - `Step5PeriodontalAssessment.svelte`
6. Oral Examination - `Step6OralExamination.svelte`
7. Medical History - `Step7MedicalHistory.svelte`
8. Current Medications - `Step8CurrentMedications.svelte`
9. Radiographic Findings - `Step9RadiograhicFindings.svelte`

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
