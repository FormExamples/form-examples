# Canadian CT Head Rule — Agent Instructions

Single-page clinical assessment form `canadian-ct-head-rule`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `canadian_ct_head_rule`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/canadian-ct-head-rule/`

## Verification

- `bin/test-form canadian-ct-head-rule`
- `bin/test-personas canadian-ct-head-rule`
- `bin/test-engine-parity canadian-ct-head-rule`
- `bin/test-engine-coverage --check-baseline canadian-ct-head-rule`
- `bin/test-blank-assessment canadian-ct-head-rule`
- `bin/test-engine-sql-values canadian-ct-head-rule`
