# Allergy Assessment — back-end-with-axum spec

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
| `/api/allergy-assessment/assessment_anaphylaxis_episodes` | GET, POST |
| `/api/allergy-assessment/assessment_anaphylaxis_episodes/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/assessment_anaphylaxis_histories` | GET, POST |
| `/api/allergy-assessment/assessment_anaphylaxis_histories/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/assessment_current_managements` | GET, POST |
| `/api/allergy-assessment/assessment_current_managements/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/assessment_drug_allergies` | GET, POST |
| `/api/allergy-assessment/assessment_drug_allergies/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/assessment_drug_allergy_items` | GET, POST |
| `/api/allergy-assessment/assessment_drug_allergy_items/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/assessment_food_allergies` | GET, POST |
| `/api/allergy-assessment/assessment_food_allergies/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/assessment_food_allergy_items` | GET, POST |
| `/api/allergy-assessment/assessment_food_allergy_items/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/assessment_other_medications` | GET, POST |
| `/api/allergy-assessment/assessment_other_medications/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/assessment_test_result_items` | GET, POST |
| `/api/allergy-assessment/assessment_test_result_items/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/assessment_testing_results` | GET, POST |
| `/api/allergy-assessment/assessment_testing_results/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/assessments` | GET, POST |
| `/api/allergy-assessment/assessments/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/clinicians` | GET, POST |
| `/api/allergy-assessment/clinicians/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/grades` | GET, POST |
| `/api/allergy-assessment/grades/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/grading_additional_flags` | GET, POST |
| `/api/allergy-assessment/grading_additional_flags/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/grading_fired_rules` | GET, POST |
| `/api/allergy-assessment/grading_fired_rules/{id}` | GET, PATCH, PUT, DELETE |
| `/api/allergy-assessment/openapi.yaml` | GET |
| `/api/allergy-assessment/patients` | GET, POST |
| `/api/allergy-assessment/patients/{id}` | GET, PATCH, PUT, DELETE |

The crate serves the full contract, with every field, at
`/api/allergy-assessment/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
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
