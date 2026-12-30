# BISAP Score for Acute Pancreatitis Mortality — Agent Instructions

Single-page clinical assessment form `bisap-score-for-pancreatitis-mortality`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `bisap_score_for_pancreatitis_mortality`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/bisap-score-for-pancreatitis-mortality/`

## Verification

- `bin/test-form bisap-score-for-pancreatitis-mortality`
- `bin/test-personas bisap-score-for-pancreatitis-mortality`
- `bin/test-engine-parity bisap-score-for-pancreatitis-mortality`
- `bin/test-engine-coverage --check-baseline bisap-score-for-pancreatitis-mortality`
- `bin/test-blank-assessment bisap-score-for-pancreatitis-mortality`
- `bin/test-engine-sql-values bisap-score-for-pancreatitis-mortality`
