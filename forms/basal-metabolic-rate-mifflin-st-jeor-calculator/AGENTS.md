# Basal Metabolic Rate (Mifflin-St Jeor) & TDEE Calculator — Agent Instructions

Single-page clinical assessment form `basal-metabolic-rate-mifflin-st-jeor-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `basal_metabolic_rate_mifflin_st_jeor_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/basal-metabolic-rate-mifflin-st-jeor-calculator/`

## Verification

- `bin/test-form basal-metabolic-rate-mifflin-st-jeor-calculator`
- `bin/test-personas basal-metabolic-rate-mifflin-st-jeor-calculator`
- `bin/test-engine-parity basal-metabolic-rate-mifflin-st-jeor-calculator`
- `bin/test-engine-coverage --check-baseline basal-metabolic-rate-mifflin-st-jeor-calculator`
- `bin/test-blank-assessment basal-metabolic-rate-mifflin-st-jeor-calculator`
- `bin/test-engine-sql-values basal-metabolic-rate-mifflin-st-jeor-calculator`
