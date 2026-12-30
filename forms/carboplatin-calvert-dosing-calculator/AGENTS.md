# Carboplatin Calvert Formula AUC Dosing Calculator — Agent Instructions

Single-page clinical assessment form `carboplatin-calvert-dosing-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `carboplatin_calvert_dosing_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/carboplatin-calvert-dosing-calculator/`

## Verification

- `bin/test-form carboplatin-calvert-dosing-calculator`
- `bin/test-personas carboplatin-calvert-dosing-calculator`
- `bin/test-engine-parity carboplatin-calvert-dosing-calculator`
- `bin/test-engine-coverage --check-baseline carboplatin-calvert-dosing-calculator`
- `bin/test-blank-assessment carboplatin-calvert-dosing-calculator`
- `bin/test-engine-sql-values carboplatin-calvert-dosing-calculator`
