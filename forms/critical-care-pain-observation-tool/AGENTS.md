# Critical-Care Pain Observation Tool (CPOT) — Agent Instructions

Single-page clinical assessment form `critical-care-pain-observation-tool`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `critical_care_pain_observation_tool`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/critical-care-pain-observation-tool/`

## Verification

- `bin/test-form critical-care-pain-observation-tool`
- `bin/test-personas critical-care-pain-observation-tool`
- `bin/test-engine-parity critical-care-pain-observation-tool`
- `bin/test-engine-coverage --check-baseline critical-care-pain-observation-tool`
- `bin/test-blank-assessment critical-care-pain-observation-tool`
- `bin/test-engine-sql-values critical-care-pain-observation-tool`
