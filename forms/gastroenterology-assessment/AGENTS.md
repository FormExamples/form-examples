# Gastroenterology Assessment

Gastrointestinal symptom evaluation covering upper and lower GI, abdominal pain, liver/pancreas function with red flag detection.

## Directory structure

- ./index.md - Project overview and documentation
- ./AGENTS.md - Agent instructions (this file, referenced by CLAUDE.md)
- ./plan.md - Development roadmap
- ./tasks.md - Task tracking
- ./front-end-with-svelte/ - SvelteKit single-page wizard + dashboard (SVAR DataGrid)
- ./back-end-with-axum/ - Back-end JSON API; Rust + axum + axa + sqlx

## Scoring system

- **Instrument**: GI Symptom Severity Score, this form's own composite, not a published instrument
- **Range**: 0 upwards; points are added for each finding
- **Bands**: Minimal 0-10, Mild 11-20, Moderate 21-30, Severe 31-40, Very Severe 41 or more (this form's own)
- **Engine files**: `types.ts`, `gi-grader.ts`, `rules.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `gi-grader.test.ts`

## Assessment steps (10 total)

1. Demographics - Step1Demographics.svelte
2. Chief Complaint - Step2ChiefComplaint.svelte
3. Upper GI Symptoms - Step3UpperGiSymptoms.svelte
4. Lower GI Symptoms - Step4LowerGiSymptoms.svelte
5. Abdominal Pain Assessment - Step5AbdominalPainAssessment.svelte
6. Liver & Pancreas - Step6LiverAndPancreas.svelte
7. Previous GI History - Step7PreviousGiHistory.svelte
8. Current Medications - Step8CurrentMedications.svelte
9. Allergies & Diet - Step9AllergiesAndDiet.svelte
10. Red Flags & Social - Step10RedFlagsAndSocial.svelte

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
