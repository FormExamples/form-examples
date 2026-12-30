# Creatinine Clearance Calculator (Cockcroft-Gault) — Agent Instructions

Single-page clinical assessment form `creatinine-clearance-cockcroft-gault-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `creatinine_clearance_cockcroft_gault_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/creatinine-clearance-cockcroft-gault-calculator/`

## Verification

- `bin/test-form creatinine-clearance-cockcroft-gault-calculator`
- `bin/test-personas creatinine-clearance-cockcroft-gault-calculator`
- `bin/test-engine-parity creatinine-clearance-cockcroft-gault-calculator`
- `bin/test-engine-coverage --check-baseline creatinine-clearance-cockcroft-gault-calculator`
- `bin/test-blank-assessment creatinine-clearance-cockcroft-gault-calculator`
- `bin/test-engine-sql-values creatinine-clearance-cockcroft-gault-calculator`
