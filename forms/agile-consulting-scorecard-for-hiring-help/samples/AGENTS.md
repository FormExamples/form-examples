# Agile Consulting Scorecard for Hiring Help — Samples

A golden sample for the TypeScript engine
(`front-end-with-svelte/src/lib/engine/score-grader.ts`).
`bin/test-engine-parity` compares that engine with the JavaScript one
(`front-end-with-html/js/score-grader.js`).

## Files

| File | Purpose |
| --- | --- |
| `sample-assessment.json` | Representative `AgileConsultingScorecardAssessment` for a fictional pharmaceuticals enterprise (Pharos Pharma) — 9 yes / 7 no / 0 unanswered |
| `sample-grade.json` | Expected `GradeResult`: total 9/16, band `medium`, recommendation `do-homework-first`, two readiness flags (`no-customer-contact`, `no-self-organization`) |

## Test

`front-end-with-svelte/src/lib/engine/parity.test.ts` grades the assessment and
compares the result with `sample-grade.json`. When a rule changes on purpose, update
that file by hand from the test's output, after checking the new grade.
