# Bishop Score for Cervical Ripening — Agent Instructions

Single-page clinical assessment form `bishop-score-for-cervical-ripening`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `bishop_score_for_cervical_ripening`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/bishop-score-for-cervical-ripening/`

## Verification

- `bin/test-form bishop-score-for-cervical-ripening`
- `bin/test-personas bishop-score-for-cervical-ripening`
- `bin/test-engine-parity bishop-score-for-cervical-ripening`
- `bin/test-engine-coverage --check-baseline bishop-score-for-cervical-ripening`
- `bin/test-blank-assessment bishop-score-for-cervical-ripening`
- `bin/test-engine-sql-values bishop-score-for-cervical-ripening`
