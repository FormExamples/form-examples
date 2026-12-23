# Vaccinations Assessment — back-end-with-axum spec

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
| `/api/vaccinations-assessment/additional_flags` | GET, POST |
| `/api/vaccinations-assessment/additional_flags/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/administration_records` | GET, POST |
| `/api/vaccinations-assessment/administration_records/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/adult_vaccinations` | GET, POST |
| `/api/vaccinations-assessment/adult_vaccinations/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/assessments` | GET, POST |
| `/api/vaccinations-assessment/assessments/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/childhood_vaccinations` | GET, POST |
| `/api/vaccinations-assessment/childhood_vaccinations/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/clinical_reviews` | GET, POST |
| `/api/vaccinations-assessment/clinical_reviews/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/clinicians` | GET, POST |
| `/api/vaccinations-assessment/clinicians/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/consent_informations` | GET, POST |
| `/api/vaccinations-assessment/consent_informations/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/contraindications_allergies` | GET, POST |
| `/api/vaccinations-assessment/contraindications_allergies/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/fired_rules` | GET, POST |
| `/api/vaccinations-assessment/fired_rules/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/grades` | GET, POST |
| `/api/vaccinations-assessment/grades/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/immunization_histories` | GET, POST |
| `/api/vaccinations-assessment/immunization_histories/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/occupational_vaccinations` | GET, POST |
| `/api/vaccinations-assessment/occupational_vaccinations/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/openapi.yaml` | GET |
| `/api/vaccinations-assessment/patients` | GET, POST |
| `/api/vaccinations-assessment/patients/{id}` | GET, PATCH, PUT, DELETE |
| `/api/vaccinations-assessment/travel_vaccinations` | GET, POST |
| `/api/vaccinations-assessment/travel_vaccinations/{id}` | GET, PATCH, PUT, DELETE |

The crate serves the full contract, with every field, at
`/api/vaccinations-assessment/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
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
