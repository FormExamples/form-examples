# Modified Rankin Scale (mRS) for Neurologic Disability — Agent Instructions

Single-page clinical assessment form `modified-rankin-scale`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `modified_rankin_scale`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/modified-rankin-scale/`

## Verification

- `bin/test-form modified-rankin-scale`
- `bin/test-personas modified-rankin-scale`
- `bin/test-engine-parity modified-rankin-scale`
- `bin/test-engine-coverage --check-baseline modified-rankin-scale`
- `bin/test-blank-assessment modified-rankin-scale`
- `bin/test-engine-sql-values modified-rankin-scale`
