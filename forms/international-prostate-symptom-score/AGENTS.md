# International Prostate Symptom Score (IPSS) — Agent Instructions

Single-page clinical assessment form `international-prostate-symptom-score`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `international_prostate_symptom_score`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/international-prostate-symptom-score/`

## Verification

- `bin/test-form international-prostate-symptom-score`
- `bin/test-personas international-prostate-symptom-score`
- `bin/test-engine-parity international-prostate-symptom-score`
- `bin/test-engine-coverage --check-baseline international-prostate-symptom-score`
- `bin/test-blank-assessment international-prostate-symptom-score`
- `bin/test-engine-sql-values international-prostate-symptom-score`
