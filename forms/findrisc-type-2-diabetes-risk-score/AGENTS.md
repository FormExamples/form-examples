# FINDRISC Type 2 Diabetes Risk Score — Agent Instructions

Single-page clinical assessment form `findrisc-type-2-diabetes-risk-score`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `findrisc_type_2_diabetes_risk_score`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/findrisc-type-2-diabetes-risk-score/`

## Verification

- `bin/test-form findrisc-type-2-diabetes-risk-score`
- `bin/test-personas findrisc-type-2-diabetes-risk-score`
- `bin/test-engine-parity findrisc-type-2-diabetes-risk-score`
- `bin/test-engine-coverage --check-baseline findrisc-type-2-diabetes-risk-score`
- `bin/test-blank-assessment findrisc-type-2-diabetes-risk-score`
- `bin/test-engine-sql-values findrisc-type-2-diabetes-risk-score`
