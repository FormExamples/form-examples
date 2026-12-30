# Clinical Opiate Withdrawal Scale (COWS) — Agent Instructions

Single-page clinical assessment form `clinical-opiate-withdrawal-scale`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `clinical_opiate_withdrawal_scale`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/clinical-opiate-withdrawal-scale/`

## Verification

- `bin/test-form clinical-opiate-withdrawal-scale`
- `bin/test-personas clinical-opiate-withdrawal-scale`
- `bin/test-engine-parity clinical-opiate-withdrawal-scale`
- `bin/test-engine-coverage --check-baseline clinical-opiate-withdrawal-scale`
- `bin/test-blank-assessment clinical-opiate-withdrawal-scale`
- `bin/test-engine-sql-values clinical-opiate-withdrawal-scale`
