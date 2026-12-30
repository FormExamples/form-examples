# US CDC/FDA VAERS Vaccine Adverse Event Report — Agent Instructions

Single-page clinical assessment form `united-states-vaers-vaccine-adverse-event-report`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `united_states_vaers_vaccine_adverse_event_report`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/united-states-vaers-vaccine-adverse-event-report/`

## Verification

- `bin/test-form united-states-vaers-vaccine-adverse-event-report`
- `bin/test-personas united-states-vaers-vaccine-adverse-event-report`
- `bin/test-engine-parity united-states-vaers-vaccine-adverse-event-report`
- `bin/test-engine-coverage --check-baseline united-states-vaers-vaccine-adverse-event-report`
- `bin/test-blank-assessment united-states-vaers-vaccine-adverse-event-report`
- `bin/test-engine-sql-values united-states-vaers-vaccine-adverse-event-report`
