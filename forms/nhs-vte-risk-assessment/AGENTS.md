# NHS National VTE Risk Assessment (NICE NG89) — Agent Instructions

Single-page clinical assessment form `nhs-vte-risk-assessment`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `nhs_vte_risk_assessment`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/nhs-vte-risk-assessment/`

## Verification

- `bin/test-form nhs-vte-risk-assessment`
- `bin/test-personas nhs-vte-risk-assessment`
- `bin/test-engine-parity nhs-vte-risk-assessment`
- `bin/test-engine-coverage --check-baseline nhs-vte-risk-assessment`
- `bin/test-blank-assessment nhs-vte-risk-assessment`
- `bin/test-engine-sql-values nhs-vte-risk-assessment`
