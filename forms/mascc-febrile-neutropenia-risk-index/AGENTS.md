# MASCC Risk Index for Febrile Neutropenia — Agent Instructions

Single-page clinical assessment form `mascc-febrile-neutropenia-risk-index`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `mascc_febrile_neutropenia_risk_index`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/mascc-febrile-neutropenia-risk-index/`

## Verification

- `bin/test-form mascc-febrile-neutropenia-risk-index`
- `bin/test-personas mascc-febrile-neutropenia-risk-index`
- `bin/test-engine-parity mascc-febrile-neutropenia-risk-index`
- `bin/test-engine-coverage --check-baseline mascc-febrile-neutropenia-risk-index`
- `bin/test-blank-assessment mascc-febrile-neutropenia-risk-index`
- `bin/test-engine-sql-values mascc-febrile-neutropenia-risk-index`
