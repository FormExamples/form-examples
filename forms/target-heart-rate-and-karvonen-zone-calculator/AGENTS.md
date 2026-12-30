# Target Heart Rate & Karvonen Training Zone Calculator — Agent Instructions

Single-page clinical assessment form `target-heart-rate-and-karvonen-zone-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `target_heart_rate_and_karvonen_zone_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/target-heart-rate-and-karvonen-zone-calculator/`

## Verification

- `bin/test-form target-heart-rate-and-karvonen-zone-calculator`
- `bin/test-personas target-heart-rate-and-karvonen-zone-calculator`
- `bin/test-engine-parity target-heart-rate-and-karvonen-zone-calculator`
- `bin/test-engine-coverage --check-baseline target-heart-rate-and-karvonen-zone-calculator`
- `bin/test-blank-assessment target-heart-rate-and-karvonen-zone-calculator`
- `bin/test-engine-sql-values target-heart-rate-and-karvonen-zone-calculator`
