# PECARN Paediatric Head Injury Rule — Agent Instructions

Single-page clinical assessment form `pecarn-paediatric-head-injury-rule`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `pecarn_paediatric_head_injury_rule`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/pecarn-paediatric-head-injury-rule/`

## Verification

- `bin/test-form pecarn-paediatric-head-injury-rule`
- `bin/test-personas pecarn-paediatric-head-injury-rule`
- `bin/test-engine-parity pecarn-paediatric-head-injury-rule`
- `bin/test-engine-coverage --check-baseline pecarn-paediatric-head-injury-rule`
- `bin/test-blank-assessment pecarn-paediatric-head-injury-rule`
- `bin/test-engine-sql-values pecarn-paediatric-head-injury-rule`
