# Estimated Due Date (Naegele's Rule) & Gestational Age Calculator — Agent Instructions

Single-page clinical assessment form `estimated-due-date-and-gestational-age-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `estimated_due_date_and_gestational_age_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/estimated-due-date-and-gestational-age-calculator/`

## Verification

- `bin/test-form estimated-due-date-and-gestational-age-calculator`
- `bin/test-personas estimated-due-date-and-gestational-age-calculator`
- `bin/test-engine-parity estimated-due-date-and-gestational-age-calculator`
- `bin/test-engine-coverage --check-baseline estimated-due-date-and-gestational-age-calculator`
- `bin/test-blank-assessment estimated-due-date-and-gestational-age-calculator`
- `bin/test-engine-sql-values estimated-due-date-and-gestational-age-calculator`
