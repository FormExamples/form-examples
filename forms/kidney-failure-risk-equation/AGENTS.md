# Kidney Failure Risk Equation (KFRE 4-Variable) — Agent Instructions

Single-page clinical assessment form `kidney-failure-risk-equation`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `kidney_failure_risk_equation`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/kidney-failure-risk-equation/`

## Verification

- `bin/test-form kidney-failure-risk-equation`
- `bin/test-personas kidney-failure-risk-equation`
- `bin/test-engine-parity kidney-failure-risk-equation`
- `bin/test-engine-coverage --check-baseline kidney-failure-risk-equation`
- `bin/test-blank-assessment kidney-failure-risk-equation`
- `bin/test-engine-sql-values kidney-failure-risk-equation`
