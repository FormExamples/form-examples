# 2023 Duke-ISCVID Criteria for Infective Endocarditis — Agent Instructions

Single-page clinical assessment form `duke-criteria-for-infective-endocarditis`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `duke_criteria_for_infective_endocarditis`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/duke-criteria-for-infective-endocarditis/`

## Verification

- `bin/test-form duke-criteria-for-infective-endocarditis`
- `bin/test-personas duke-criteria-for-infective-endocarditis`
- `bin/test-engine-parity duke-criteria-for-infective-endocarditis`
- `bin/test-engine-coverage --check-baseline duke-criteria-for-infective-endocarditis`
- `bin/test-blank-assessment duke-criteria-for-infective-endocarditis`
- `bin/test-engine-sql-values duke-criteria-for-infective-endocarditis`
