# APRI — AST-to-Platelet Ratio Index Calculator — Agent Instructions

Single-page clinical assessment form `apri-liver-fibrosis-score-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `apri_liver_fibrosis_score_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/apri-liver-fibrosis-score-calculator/`

## Verification

- `bin/test-form apri-liver-fibrosis-score-calculator`
- `bin/test-personas apri-liver-fibrosis-score-calculator`
- `bin/test-engine-parity apri-liver-fibrosis-score-calculator`
- `bin/test-engine-coverage --check-baseline apri-liver-fibrosis-score-calculator`
- `bin/test-blank-assessment apri-liver-fibrosis-score-calculator`
- `bin/test-engine-sql-values apri-liver-fibrosis-score-calculator`
