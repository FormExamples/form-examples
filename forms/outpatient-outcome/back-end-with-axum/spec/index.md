# Outpatient Outcome Report — back-end-with-axum spec

JSON API contract for the `back-end-with-axum/` crate. The form's domain spec is
[`../../spec/index.md`](../../spec/index.md). The conventions every crate shares
(stack, errors, paging, limits, health routes) are in
[`AGENTS/back-end-with-axum.md`](../../../../AGENTS/back-end-with-axum.md).

## 1. Resources

The API is relational: one resource per table in [`../../sql/`](../../sql/), with
the same columns. There is no single JSONB table. Primary keys are UUIDs.

## 2. Routes

| Path | Methods |
| --- | --- |
| `/api/outpatient-outcome/clinicians` | GET, POST |
| `/api/outpatient-outcome/clinicians/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/openapi.yaml` | GET |
| `/api/outpatient-outcome/outpatient_outcome_clinicals` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_clinicals/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcome_encounters` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_encounters/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcome_followups` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_followups/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcome_grade_flags` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_grade_flags/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcome_grade_rules` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_grade_rules/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcome_grades` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_grades/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcome_operationals` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_operationals/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcome_prem_ffts` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_prem_ffts/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcome_prom_eq5d5ls` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_prom_eq5d5ls/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcome_prom_grcs` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_prom_grcs/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcome_prom_promis` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_prom_promis/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcome_signoffs` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcome_signoffs/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/outpatient_outcomes` | GET, POST |
| `/api/outpatient-outcome/outpatient_outcomes/{id}` | GET, PATCH, PUT, DELETE |
| `/api/outpatient-outcome/patients` | GET, POST |
| `/api/outpatient-outcome/patients/{id}` | GET, PATCH, PUT, DELETE |

The crate serves the full contract, with every field, at
`/api/outpatient-outcome/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
fails when that document and the routes differ.

## 3. Wire format

- Bodies are `application/json` with camelCase keys.
- Unanswered text is an empty string. Unanswered numbers, dates and times are `null`.
- A list answers a bare array, paged by signed cursor, with no total.
- `DELETE` marks a row as deleted. Reads and updates then skip it.

## 4. Errors

Every failure answers RFC 9457 `application/problem+json`. A value the schema
refuses answers `422`, and a broken unique or foreign key answers `409`.

## 5. Engine

None. The front ends grade the form (`../../front-end-with-html/js/`,
`../../front-end-with-svelte/src/lib/`); this crate stores and serves the result.

## 6. Out of scope

HTML rendering, templates, CSS, browser JavaScript, and cookie sessions.
