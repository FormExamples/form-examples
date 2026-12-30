# UKELD — UK Model for End-Stage Liver Disease Calculator — Agent Instructions

Single-page clinical assessment form `ukeld-liver-transplant-score-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `ukeld_liver_transplant_score_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/ukeld-liver-transplant-score-calculator/`

## Verification

- `bin/test-form ukeld-liver-transplant-score-calculator`
- `bin/test-personas ukeld-liver-transplant-score-calculator`
- `bin/test-engine-parity ukeld-liver-transplant-score-calculator`
- `bin/test-engine-coverage --check-baseline ukeld-liver-transplant-score-calculator`
- `bin/test-blank-assessment ukeld-liver-transplant-score-calculator`
- `bin/test-engine-sql-values ukeld-liver-transplant-score-calculator`
