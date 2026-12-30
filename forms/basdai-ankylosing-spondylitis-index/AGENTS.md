# BASDAI — Bath Ankylosing Spondylitis Disease Activity Index — Agent Instructions

Single-page clinical assessment form `basdai-ankylosing-spondylitis-index`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `basdai_ankylosing_spondylitis_index`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/basdai-ankylosing-spondylitis-index/`

## Verification

- `bin/test-form basdai-ankylosing-spondylitis-index`
- `bin/test-personas basdai-ankylosing-spondylitis-index`
- `bin/test-engine-parity basdai-ankylosing-spondylitis-index`
- `bin/test-engine-coverage --check-baseline basdai-ankylosing-spondylitis-index`
- `bin/test-blank-assessment basdai-ankylosing-spondylitis-index`
- `bin/test-engine-sql-values basdai-ankylosing-spondylitis-index`
