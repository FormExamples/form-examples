# Orthopaedic Assessment — back-end-with-axum spec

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
| `/api/orthopedic-assessment/assessment_imaging_histories` | GET, POST |
| `/api/orthopedic-assessment/assessment_imaging_histories/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/assessment_imaging_items` | GET, POST |
| `/api/orthopedic-assessment/assessment_imaging_items/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/assessment_range_of_motions` | GET, POST |
| `/api/orthopedic-assessment/assessment_range_of_motions/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/assessment_rom_measurements` | GET, POST |
| `/api/orthopedic-assessment/assessment_rom_measurements/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/assessment_strength_test_items` | GET, POST |
| `/api/orthopedic-assessment/assessment_strength_test_items/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/assessment_strength_testings` | GET, POST |
| `/api/orthopedic-assessment/assessment_strength_testings/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/assessment_surgery_items` | GET, POST |
| `/api/orthopedic-assessment/assessment_surgery_items/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/assessment_surgical_histories` | GET, POST |
| `/api/orthopedic-assessment/assessment_surgical_histories/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/assessments` | GET, POST |
| `/api/orthopedic-assessment/assessments/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/clinicians` | GET, POST |
| `/api/orthopedic-assessment/clinicians/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/grades` | GET, POST |
| `/api/orthopedic-assessment/grades/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/grading_additional_flags` | GET, POST |
| `/api/orthopedic-assessment/grading_additional_flags/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/grading_fired_rules` | GET, POST |
| `/api/orthopedic-assessment/grading_fired_rules/{id}` | GET, PATCH, PUT, DELETE |
| `/api/orthopedic-assessment/openapi.yaml` | GET |
| `/api/orthopedic-assessment/patients` | GET, POST |
| `/api/orthopedic-assessment/patients/{id}` | GET, PATCH, PUT, DELETE |

The crate serves the full contract, with every field, at
`/api/orthopedic-assessment/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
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
