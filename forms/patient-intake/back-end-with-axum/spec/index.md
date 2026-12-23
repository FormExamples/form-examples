# Patient Intake — back-end-with-axum spec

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
| `/api/patient-intake/assessment_allergies` | GET, POST |
| `/api/patient-intake/assessment_allergies/{id}` | GET, PATCH, PUT, DELETE |
| `/api/patient-intake/assessment_allergy_items` | GET, POST |
| `/api/patient-intake/assessment_allergy_items/{id}` | GET, PATCH, PUT, DELETE |
| `/api/patient-intake/assessment_medication_items` | GET, POST |
| `/api/patient-intake/assessment_medication_items/{id}` | GET, PATCH, PUT, DELETE |
| `/api/patient-intake/assessment_medications` | GET, POST |
| `/api/patient-intake/assessment_medications/{id}` | GET, PATCH, PUT, DELETE |
| `/api/patient-intake/assessments` | GET, POST |
| `/api/patient-intake/assessments/{id}` | GET, PATCH, PUT, DELETE |
| `/api/patient-intake/clinicians` | GET, POST |
| `/api/patient-intake/clinicians/{id}` | GET, PATCH, PUT, DELETE |
| `/api/patient-intake/grades` | GET, POST |
| `/api/patient-intake/grades/{id}` | GET, PATCH, PUT, DELETE |
| `/api/patient-intake/grading_additional_flags` | GET, POST |
| `/api/patient-intake/grading_additional_flags/{id}` | GET, PATCH, PUT, DELETE |
| `/api/patient-intake/grading_fired_rules` | GET, POST |
| `/api/patient-intake/grading_fired_rules/{id}` | GET, PATCH, PUT, DELETE |
| `/api/patient-intake/openapi.yaml` | GET |
| `/api/patient-intake/patients` | GET, POST |
| `/api/patient-intake/patients/{id}` | GET, PATCH, PUT, DELETE |

The crate serves the full contract, with every field, at
`/api/patient-intake/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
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
