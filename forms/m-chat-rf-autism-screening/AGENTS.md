# M-CHAT-R/F Toddler Autism Screening — Agent Instructions

Single-page clinical assessment form `m-chat-rf-autism-screening`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `m_chat_rf_autism_screening`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/m-chat-rf-autism-screening/`

## Verification

- `bin/test-form m-chat-rf-autism-screening`
- `bin/test-personas m-chat-rf-autism-screening`
- `bin/test-engine-parity m-chat-rf-autism-screening`
- `bin/test-engine-coverage --check-baseline m-chat-rf-autism-screening`
- `bin/test-blank-assessment m-chat-rf-autism-screening`
- `bin/test-engine-sql-values m-chat-rf-autism-screening`
