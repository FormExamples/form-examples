# Surgical Site Infection (SSI) Surveillance Form — Agent Instructions

Single-page clinical assessment form `surgical-site-infection-surveillance`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `surgical_site_infection_surveillance`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/surgical-site-infection-surveillance/`

## Verification

- `bin/test-form surgical-site-infection-surveillance`
- `bin/test-personas surgical-site-infection-surveillance`
- `bin/test-engine-parity surgical-site-infection-surveillance`
- `bin/test-engine-coverage --check-baseline surgical-site-infection-surveillance`
- `bin/test-blank-assessment surgical-site-infection-surveillance`
- `bin/test-engine-sql-values surgical-site-infection-surveillance`
