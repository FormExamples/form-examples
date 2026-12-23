# Casualty Card Form — back-end-with-axum spec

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
| `/api/casualty-card-form/casualty_card_allergies` | GET, POST |
| `/api/casualty-card-form/casualty_card_allergies/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_arrival_triages` | GET, POST |
| `/api/casualty-card-form/casualty_card_arrival_triages/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_assessment_plans` | GET, POST |
| `/api/casualty-card-form/casualty_card_assessment_plans/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_clinical_examinations` | GET, POST |
| `/api/casualty-card-form/casualty_card_clinical_examinations/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_demographics` | GET, POST |
| `/api/casualty-card-form/casualty_card_demographics/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_dispositions` | GET, POST |
| `/api/casualty-card-form/casualty_card_dispositions/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_gps` | GET, POST |
| `/api/casualty-card-form/casualty_card_gps/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_investigations` | GET, POST |
| `/api/casualty-card-form/casualty_card_investigations/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_medical_histories` | GET, POST |
| `/api/casualty-card-form/casualty_card_medical_histories/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_medications` | GET, POST |
| `/api/casualty-card-form/casualty_card_medications/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_next_of_kins` | GET, POST |
| `/api/casualty-card-form/casualty_card_next_of_kins/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_pain_assessments` | GET, POST |
| `/api/casualty-card-form/casualty_card_pain_assessments/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_presenting_complaints` | GET, POST |
| `/api/casualty-card-form/casualty_card_presenting_complaints/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_primary_surveys` | GET, POST |
| `/api/casualty-card-form/casualty_card_primary_surveys/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_safeguarding_consents` | GET, POST |
| `/api/casualty-card-form/casualty_card_safeguarding_consents/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_treatments` | GET, POST |
| `/api/casualty-card-form/casualty_card_treatments/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_card_vital_signs` | GET, POST |
| `/api/casualty-card-form/casualty_card_vital_signs/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/casualty_cards` | GET, POST |
| `/api/casualty-card-form/casualty_cards/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/clinicians` | GET, POST |
| `/api/casualty-card-form/clinicians/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/flagged_issues` | GET, POST |
| `/api/casualty-card-form/flagged_issues/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/news2_results` | GET, POST |
| `/api/casualty-card-form/news2_results/{id}` | GET, PATCH, PUT, DELETE |
| `/api/casualty-card-form/openapi.yaml` | GET |
| `/api/casualty-card-form/patients` | GET, POST |
| `/api/casualty-card-form/patients/{id}` | GET, PATCH, PUT, DELETE |

The crate serves the full contract, with every field, at
`/api/casualty-card-form/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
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
