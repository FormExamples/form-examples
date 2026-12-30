# Free Water Deficit Calculator in Hypernatraemia — Agent Instructions

Single-page clinical assessment form `free-water-deficit-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `free_water_deficit_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/free-water-deficit-calculator/`

## Verification

- `bin/test-form free-water-deficit-calculator`
- `bin/test-personas free-water-deficit-calculator`
- `bin/test-engine-parity free-water-deficit-calculator`
- `bin/test-engine-coverage --check-baseline free-water-deficit-calculator`
- `bin/test-blank-assessment free-water-deficit-calculator`
- `bin/test-engine-sql-values free-water-deficit-calculator`
