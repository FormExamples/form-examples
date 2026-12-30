# Apfel Score for Postoperative Nausea and Vomiting (PONV) — Agent Instructions

Single-page clinical assessment form `apfel-score-for-postoperative-nausea-and-vomiting`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `apfel_score_for_postoperative_nausea_and_vomiting`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/apfel-score-for-postoperative-nausea-and-vomiting/`

## Verification

- `bin/test-form apfel-score-for-postoperative-nausea-and-vomiting`
- `bin/test-personas apfel-score-for-postoperative-nausea-and-vomiting`
- `bin/test-engine-parity apfel-score-for-postoperative-nausea-and-vomiting`
- `bin/test-engine-coverage --check-baseline apfel-score-for-postoperative-nausea-and-vomiting`
- `bin/test-blank-assessment apfel-score-for-postoperative-nausea-and-vomiting`
- `bin/test-engine-sql-values apfel-score-for-postoperative-nausea-and-vomiting`
