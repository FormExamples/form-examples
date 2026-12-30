# SBAR Clinical Handover & Escalation — Agent Instructions

Single-page clinical assessment form `sbar-clinical-handover`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `sbar_clinical_handover`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/sbar-clinical-handover/`

## Verification

- `bin/test-form sbar-clinical-handover`
- `bin/test-personas sbar-clinical-handover`
- `bin/test-engine-parity sbar-clinical-handover`
- `bin/test-engine-coverage --check-baseline sbar-clinical-handover`
- `bin/test-blank-assessment sbar-clinical-handover`
- `bin/test-engine-sql-values sbar-clinical-handover`
