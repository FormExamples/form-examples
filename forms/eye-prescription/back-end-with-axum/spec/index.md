# Eye Prescription — back-end-with-axum spec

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
| `/api/eye-prescription/eye_prescription_eyes` | GET, POST |
| `/api/eye-prescription/eye_prescription_eyes/{id}` | GET, PATCH, PUT, DELETE |
| `/api/eye-prescription/eye_prescription_grade_flags` | GET, POST |
| `/api/eye-prescription/eye_prescription_grade_flags/{id}` | GET, PATCH, PUT, DELETE |
| `/api/eye-prescription/eye_prescription_grade_rules` | GET, POST |
| `/api/eye-prescription/eye_prescription_grade_rules/{id}` | GET, PATCH, PUT, DELETE |
| `/api/eye-prescription/eye_prescription_grades` | GET, POST |
| `/api/eye-prescription/eye_prescription_grades/{id}` | GET, PATCH, PUT, DELETE |
| `/api/eye-prescription/eye_prescription_lens_recommendations` | GET, POST |
| `/api/eye-prescription/eye_prescription_lens_recommendations/{id}` | GET, PATCH, PUT, DELETE |
| `/api/eye-prescription/eye_prescription_ocular_health_findings` | GET, POST |
| `/api/eye-prescription/eye_prescription_ocular_health_findings/{id}` | GET, PATCH, PUT, DELETE |
| `/api/eye-prescription/eye_prescription_pupillary_distances` | GET, POST |
| `/api/eye-prescription/eye_prescription_pupillary_distances/{id}` | GET, PATCH, PUT, DELETE |
| `/api/eye-prescription/eye_prescription_visual_acuities` | GET, POST |
| `/api/eye-prescription/eye_prescription_visual_acuities/{id}` | GET, PATCH, PUT, DELETE |
| `/api/eye-prescription/eye_prescriptions` | GET, POST |
| `/api/eye-prescription/eye_prescriptions/{id}` | GET, PATCH, PUT, DELETE |
| `/api/eye-prescription/openapi.yaml` | GET |
| `/api/eye-prescription/patients` | GET, POST |
| `/api/eye-prescription/patients/{id}` | GET, PATCH, PUT, DELETE |
| `/api/eye-prescription/prescribers` | GET, POST |
| `/api/eye-prescription/prescribers/{id}` | GET, PATCH, PUT, DELETE |

The crate serves the full contract, with every field, at
`/api/eye-prescription/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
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
