# UK Blue Badge Mobility & Hidden-Disability Assessment — Agent Instructions

Single-page clinical assessment form `united-kingdom-blue-badge-mobility-assessment`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `united_kingdom_blue_badge_mobility_assessment`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/united-kingdom-blue-badge-mobility-assessment/`

## Verification

- `bin/test-form united-kingdom-blue-badge-mobility-assessment`
- `bin/test-personas united-kingdom-blue-badge-mobility-assessment`
- `bin/test-engine-parity united-kingdom-blue-badge-mobility-assessment`
- `bin/test-engine-coverage --check-baseline united-kingdom-blue-badge-mobility-assessment`
- `bin/test-blank-assessment united-kingdom-blue-badge-mobility-assessment`
- `bin/test-engine-sql-values united-kingdom-blue-badge-mobility-assessment`
