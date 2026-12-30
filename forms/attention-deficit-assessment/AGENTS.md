# Attention Deficit Assessment

ADHD screening using the ASRS (Adult ADHD Self-Report Scale) v1.1 screener.

## Directory structure

- ./index.md - Project overview and documentation
- ./AGENTS.md - Agent instructions (this file, referenced by CLAUDE.md)
- ./plan.md - Development roadmap
- ./tasks.md - Task tracking
- ./front-end-with-svelte/ - SvelteKit single-page wizard + dashboard (SVAR DataGrid)
- ./back-end-with-axum/ - Back-end JSON API; Rust + axum + axa + sqlx

## Scoring system

- **Instrument**: ASRS Screener (Adult ADHD Self-Report Scale v1.1)
- **Range**: Part A (6 questions, screener) + Part B (12 questions, supplemental)
- **Categories**: 4 or more Part A answers in the darkly shaded range = symptoms highly consistent with adult ADHD; 0 to 3 = screen negative. Totals and subscores have no published cut-off and do not change the result
- **Engine files**: `types.ts`, `asrs-grader.ts`, `asrs-rules.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `asrs-grader.test.ts`

## Assessment steps (10 total)

1. Demographics - `Step1Demographics.svelte`
2. ASRS Part A Screener - `Step2AsrsPartA.svelte`
3. ASRS Part B - `Step3AsrsPartB.svelte`
4. Childhood History - `Step4ChildhoodHistory.svelte`
5. Functional Impact - `Step5FunctionalImpact.svelte`
6. Comorbid Conditions - `Step6ComorbidConditions.svelte`
7. Current Medications - `Step7CurrentMedications.svelte`
8. Allergies - `Step8Allergies.svelte`
9. Medical History - `Step9MedicalHistory.svelte`
10. Social & Support - `Step10SocialSupport.svelte`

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
