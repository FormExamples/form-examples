# Canadian C-Spine Rule — Agent Instructions

Single-page clinical assessment form `canadian-c-spine-rule`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `canadian_c_spine_rule`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/canadian-c-spine-rule/`

## Verification

- `bin/test-form canadian-c-spine-rule`
- `bin/test-personas canadian-c-spine-rule`
- `bin/test-engine-parity canadian-c-spine-rule`
- `bin/test-engine-coverage --check-baseline canadian-c-spine-rule`
- `bin/test-blank-assessment canadian-c-spine-rule`
- `bin/test-engine-sql-values canadian-c-spine-rule`
