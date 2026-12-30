# Morphine Milligram Equivalents (MME/day) Calculator — Agent Instructions

Single-page clinical assessment form `morphine-milligram-equivalents-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `morphine_milligram_equivalents_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/morphine-milligram-equivalents-calculator/`

## Verification

- `bin/test-form morphine-milligram-equivalents-calculator`
- `bin/test-personas morphine-milligram-equivalents-calculator`
- `bin/test-engine-parity morphine-milligram-equivalents-calculator`
- `bin/test-engine-coverage --check-baseline morphine-milligram-equivalents-calculator`
- `bin/test-blank-assessment morphine-milligram-equivalents-calculator`
- `bin/test-engine-sql-values morphine-milligram-equivalents-calculator`
