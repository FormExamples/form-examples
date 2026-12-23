# Medical Operation Note — back-end-with-axum spec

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
| `/api/medical-operation-note/clinicians` | GET, POST |
| `/api/medical-operation-note/clinicians/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/medical_operation_note_complications` | GET, POST |
| `/api/medical-operation-note/medical_operation_note_complications/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/medical_operation_note_drains` | GET, POST |
| `/api/medical-operation-note/medical_operation_note_drains/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/medical_operation_note_grade_flags` | GET, POST |
| `/api/medical-operation-note/medical_operation_note_grade_flags/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/medical_operation_note_grade_rules` | GET, POST |
| `/api/medical-operation-note/medical_operation_note_grade_rules/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/medical_operation_note_grades` | GET, POST |
| `/api/medical-operation-note/medical_operation_note_grades/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/medical_operation_note_implants` | GET, POST |
| `/api/medical-operation-note/medical_operation_note_implants/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/medical_operation_note_procedures` | GET, POST |
| `/api/medical-operation-note/medical_operation_note_procedures/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/medical_operation_note_specimens` | GET, POST |
| `/api/medical-operation-note/medical_operation_note_specimens/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/medical_operation_note_steps` | GET, POST |
| `/api/medical-operation-note/medical_operation_note_steps/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/medical_operation_note_team_members` | GET, POST |
| `/api/medical-operation-note/medical_operation_note_team_members/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/medical_operation_notes` | GET, POST |
| `/api/medical-operation-note/medical_operation_notes/{id}` | GET, PATCH, PUT, DELETE |
| `/api/medical-operation-note/openapi.yaml` | GET |
| `/api/medical-operation-note/patients` | GET, POST |
| `/api/medical-operation-note/patients/{id}` | GET, PATCH, PUT, DELETE |

The crate serves the full contract, with every field, at
`/api/medical-operation-note/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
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

`src/medical_operation_note/engine/` is a pure Rust copy of the front-end scoring engine.
`tests/engine/personas_test.rs` grades every entry of `../../examples/personas.json`
and compares the whole result.

## 6. Out of scope

HTML rendering, templates, CSS, browser JavaScript, and cookie sessions.
