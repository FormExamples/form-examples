# UK Notifiable Infectious Disease Report (UKHSA NOIDS) — Agent Instructions

Single-page clinical assessment form `united-kingdom-notifiable-infectious-disease-report`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `united_kingdom_notifiable_infectious_disease_report`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/united-kingdom-notifiable-infectious-disease-report/`

## Verification

- `bin/test-form united-kingdom-notifiable-infectious-disease-report`
- `bin/test-personas united-kingdom-notifiable-infectious-disease-report`
- `bin/test-engine-parity united-kingdom-notifiable-infectious-disease-report`
- `bin/test-engine-coverage --check-baseline united-kingdom-notifiable-infectious-disease-report`
- `bin/test-blank-assessment united-kingdom-notifiable-infectious-disease-report`
- `bin/test-engine-sql-values united-kingdom-notifiable-infectious-disease-report`
