# ORBIT-AF Bleeding Risk Score — Agent Instructions

Single-page clinical assessment form `orbit-bleeding-risk-score`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `orbit_bleeding_risk_score`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/orbit-bleeding-risk-score/`

## Verification

- `bin/test-form orbit-bleeding-risk-score`
- `bin/test-personas orbit-bleeding-risk-score`
- `bin/test-engine-parity orbit-bleeding-risk-score`
- `bin/test-engine-coverage --check-baseline orbit-bleeding-risk-score`
- `bin/test-blank-assessment orbit-bleeding-risk-score`
- `bin/test-engine-sql-values orbit-bleeding-risk-score`
