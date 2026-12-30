# Richmond Agitation-Sedation Scale (RASS) — Agent Instructions

Single-page clinical assessment form `richmond-agitation-sedation-scale`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `richmond_agitation_sedation_scale`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/richmond-agitation-sedation-scale/`

## Verification

- `bin/test-form richmond-agitation-sedation-scale`
- `bin/test-personas richmond-agitation-sedation-scale`
- `bin/test-engine-parity richmond-agitation-sedation-scale`
- `bin/test-engine-coverage --check-baseline richmond-agitation-sedation-scale`
- `bin/test-blank-assessment richmond-agitation-sedation-scale`
- `bin/test-engine-sql-values richmond-agitation-sedation-scale`
