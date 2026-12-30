# HbA1c (IFCC ↔ DCCT) & Estimated Average Glucose (eAG) Calculator — Agent Instructions

Single-page clinical assessment form `hba1c-to-estimated-average-glucose-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `hba1c_to_estimated_average_glucose_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/hba1c-to-estimated-average-glucose-calculator/`

## Verification

- `bin/test-form hba1c-to-estimated-average-glucose-calculator`
- `bin/test-personas hba1c-to-estimated-average-glucose-calculator`
- `bin/test-engine-parity hba1c-to-estimated-average-glucose-calculator`
- `bin/test-engine-coverage --check-baseline hba1c-to-estimated-average-glucose-calculator`
- `bin/test-blank-assessment hba1c-to-estimated-average-glucose-calculator`
- `bin/test-engine-sql-values hba1c-to-estimated-average-glucose-calculator`
