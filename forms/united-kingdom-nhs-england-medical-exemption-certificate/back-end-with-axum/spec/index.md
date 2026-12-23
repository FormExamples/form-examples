# UK NHS England Medical Exemption Certificate (FP92A) — back-end-with-axum spec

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
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/application_eligible_conditions` | GET, POST |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/application_eligible_conditions/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/applications` | GET, POST |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/applications/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/eligible_conditions` | GET, POST |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/eligible_conditions/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/grade_additional_flags` | GET, POST |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/grade_additional_flags/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/grade_fired_rules` | GET, POST |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/grade_fired_rules/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/grades` | GET, POST |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/grades/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/openapi.yaml` | GET |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/patients` | GET, POST |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/patients/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/practitioners` | GET, POST |
| `/api/united-kingdom-nhs-england-medical-exemption-certificate/practitioners/{id}` | GET, PATCH, PUT, DELETE |

The crate serves the full contract, with every field, at
`/api/united-kingdom-nhs-england-medical-exemption-certificate/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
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
