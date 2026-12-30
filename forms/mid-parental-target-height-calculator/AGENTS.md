# Mid-Parental Target Height Calculator (Tanner Formula) — Agent Instructions

Single-page clinical assessment form `mid-parental-target-height-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `mid_parental_target_height_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/mid-parental-target-height-calculator/`

## Verification

- `bin/test-form mid-parental-target-height-calculator`
- `bin/test-personas mid-parental-target-height-calculator`
- `bin/test-engine-parity mid-parental-target-height-calculator`
- `bin/test-engine-coverage --check-baseline mid-parental-target-height-calculator`
- `bin/test-blank-assessment mid-parental-target-height-calculator`
- `bin/test-engine-sql-values mid-parental-target-height-calculator`
