# US Navy Circumference Body Fat Percentage Calculator — Agent Instructions

Single-page clinical assessment form `body-fat-percentage-navy-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `body_fat_percentage_navy_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/body-fat-percentage-navy-calculator/`

## Verification

- `bin/test-form body-fat-percentage-navy-calculator`
- `bin/test-personas body-fat-percentage-navy-calculator`
- `bin/test-engine-parity body-fat-percentage-navy-calculator`
- `bin/test-engine-coverage --check-baseline body-fat-percentage-navy-calculator`
- `bin/test-blank-assessment body-fat-percentage-navy-calculator`
- `bin/test-engine-sql-values body-fat-percentage-navy-calculator`
