# Adult Safeguarding Referral (Care Act 2014 s.42) — Agent Instructions

Single-page clinical assessment form `adult-safeguarding-referral`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `adult_safeguarding_referral`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/adult-safeguarding-referral/`

## Verification

- `bin/test-form adult-safeguarding-referral`
- `bin/test-personas adult-safeguarding-referral`
- `bin/test-engine-parity adult-safeguarding-referral`
- `bin/test-engine-coverage --check-baseline adult-safeguarding-referral`
- `bin/test-blank-assessment adult-safeguarding-referral`
- `bin/test-engine-sql-values adult-safeguarding-referral`
