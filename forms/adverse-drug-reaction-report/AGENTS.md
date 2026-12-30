# Adverse Drug Reaction (ADR) Report & Naranjo Scale — Agent Instructions

Single-page clinical assessment form `adverse-drug-reaction-report`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `adverse_drug_reaction_report`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/adverse-drug-reaction-report/`

## Verification

- `bin/test-form adverse-drug-reaction-report`
- `bin/test-personas adverse-drug-reaction-report`
- `bin/test-engine-parity adverse-drug-reaction-report`
- `bin/test-engine-coverage --check-baseline adverse-drug-reaction-report`
- `bin/test-blank-assessment adverse-drug-reaction-report`
- `bin/test-engine-sql-values adverse-drug-reaction-report`
