# Systemic Corticosteroid Dose Equivalence & Adrenal Safety Calculator — Agent Instructions

Single-page clinical assessment form `corticosteroid-equivalence-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `corticosteroid_equivalence_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/corticosteroid-equivalence-calculator/`

## Verification

- `bin/test-form corticosteroid-equivalence-calculator`
- `bin/test-personas corticosteroid-equivalence-calculator`
- `bin/test-engine-parity corticosteroid-equivalence-calculator`
- `bin/test-engine-coverage --check-baseline corticosteroid-equivalence-calculator`
- `bin/test-blank-assessment corticosteroid-equivalence-calculator`
- `bin/test-engine-sql-values corticosteroid-equivalence-calculator`
