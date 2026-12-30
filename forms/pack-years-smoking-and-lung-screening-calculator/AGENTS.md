# Smoking Pack-Years & Lung Cancer Screening Eligibility Calculator — Agent Instructions

Single-page clinical assessment form `pack-years-smoking-and-lung-screening-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `pack_years_smoking_and_lung_screening_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/pack-years-smoking-and-lung-screening-calculator/`

## Verification

- `bin/test-form pack-years-smoking-and-lung-screening-calculator`
- `bin/test-personas pack-years-smoking-and-lung-screening-calculator`
- `bin/test-engine-parity pack-years-smoking-and-lung-screening-calculator`
- `bin/test-engine-coverage --check-baseline pack-years-smoking-and-lung-screening-calculator`
- `bin/test-blank-assessment pack-years-smoking-and-lung-screening-calculator`
- `bin/test-engine-sql-values pack-years-smoking-and-lung-screening-calculator`
