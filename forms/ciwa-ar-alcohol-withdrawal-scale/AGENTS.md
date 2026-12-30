# CIWA-Ar Alcohol Withdrawal Scale — Agent Instructions

Single-page clinical assessment form `ciwa-ar-alcohol-withdrawal-scale`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `ciwa_ar_alcohol_withdrawal_scale`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/ciwa-ar-alcohol-withdrawal-scale/`

## Verification

- `bin/test-form ciwa-ar-alcohol-withdrawal-scale`
- `bin/test-personas ciwa-ar-alcohol-withdrawal-scale`
- `bin/test-engine-parity ciwa-ar-alcohol-withdrawal-scale`
- `bin/test-engine-coverage --check-baseline ciwa-ar-alcohol-withdrawal-scale`
- `bin/test-blank-assessment ciwa-ar-alcohol-withdrawal-scale`
- `bin/test-engine-sql-values ciwa-ar-alcohol-withdrawal-scale`
