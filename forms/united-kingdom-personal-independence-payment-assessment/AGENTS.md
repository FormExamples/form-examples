# United Kingdom Personal Independence Payment (PIP2) Assessment — Agent Instructions

Single-page clinical assessment form `united-kingdom-personal-independence-payment-assessment`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `united_kingdom_personal_independence_payment_assessment`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/united-kingdom-personal-independence-payment-assessment/`

## Verification

- `bin/test-form united-kingdom-personal-independence-payment-assessment`
- `bin/test-personas united-kingdom-personal-independence-payment-assessment`
- `bin/test-engine-parity united-kingdom-personal-independence-payment-assessment`
- `bin/test-engine-coverage --check-baseline united-kingdom-personal-independence-payment-assessment`
- `bin/test-blank-assessment united-kingdom-personal-independence-payment-assessment`
- `bin/test-engine-sql-values united-kingdom-personal-independence-payment-assessment`
