# Psychiatry Assessment

Comprehensive psychiatric evaluation using the GAF (Global Assessment of Functioning) Scale with mental status examination, risk assessment, and capacity evaluation.

## Directory structure

- ./index.md - Project overview and documentation
- ./AGENTS.md - Agent instructions (this file, referenced by CLAUDE.md)
- ./plan.md - Development roadmap
- ./tasks.md - Task tracking
- ./front-end-with-svelte/ - SvelteKit single-page wizard + dashboard (SVAR DataGrid)
- ./back-end-with-axum/ - Back-end JSON API; Rust + axum + axa + sqlx

## Scoring system

- **Instrument**: GAF Scale (Global Assessment of Functioning)
- **Method**: the clinician rates it; the engine records it and never computes it
- **Range**: 1-100
- **Categories**: 91-100 = Superior functioning, 51-60 = Moderate symptoms, 1-10 = Persistent danger
- **Engine files**: `types.ts`, `gaf-grader.ts`, `gaf-rules.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `gaf-grader.test.ts`

## Assessment steps (12 total)

1. Demographics - `Step1Demographics.svelte`
2. Presenting Complaint - `Step2PresentingComplaint.svelte`
3. Psychiatric History - `Step3PsychiatricHistory.svelte`
4. Mental Status Exam - `Step4MentalStatusExam.svelte`
5. Risk Assessment - `Step5RiskAssessment.svelte`
6. Mood & Anxiety - `Step6MoodAndAnxiety.svelte`
7. Substance Use - `Step7SubstanceUse.svelte`
8. Current Medications - `Step8CurrentMedications.svelte`
9. Medical History - `Step9MedicalHistory.svelte`
10. Social History - `Step10SocialHistory.svelte`
11. Capacity & Consent - `Step11CapacityAndConsent.svelte`
12. Global Functioning (GAF) - `Step12GlobalFunctioning.svelte`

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
