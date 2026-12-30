# DAS28-ESR Rheumatoid Arthritis Disease Activity Score — Agent Instructions

Single-page clinical assessment form `das28-rheumatoid-arthritis-activity-score`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `das28_rheumatoid_arthritis_activity_score`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/das28-rheumatoid-arthritis-activity-score/`

## Verification

- `bin/test-form das28-rheumatoid-arthritis-activity-score`
- `bin/test-personas das28-rheumatoid-arthritis-activity-score`
- `bin/test-engine-parity das28-rheumatoid-arthritis-activity-score`
- `bin/test-engine-coverage --check-baseline das28-rheumatoid-arthritis-activity-score`
- `bin/test-blank-assessment das28-rheumatoid-arthritis-activity-score`
- `bin/test-engine-sql-values das28-rheumatoid-arthritis-activity-score`
