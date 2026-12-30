# 4Ts Score for Heparin-Induced Thrombocytopenia (HIT) — Agent Instructions

Single-page clinical assessment form `four-ts-score-for-heparin-induced-thrombocytopenia`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `four_ts_score_for_heparin_induced_thrombocytopenia`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/four-ts-score-for-heparin-induced-thrombocytopenia/`

## Verification

- `bin/test-form four-ts-score-for-heparin-induced-thrombocytopenia`
- `bin/test-personas four-ts-score-for-heparin-induced-thrombocytopenia`
- `bin/test-engine-parity four-ts-score-for-heparin-induced-thrombocytopenia`
- `bin/test-engine-coverage --check-baseline four-ts-score-for-heparin-induced-thrombocytopenia`
- `bin/test-blank-assessment four-ts-score-for-heparin-induced-thrombocytopenia`
- `bin/test-engine-sql-values four-ts-score-for-heparin-induced-thrombocytopenia`
