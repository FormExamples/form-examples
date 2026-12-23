# United Kingdom Lasting Power of Attorney for Health and Care Decisions — back-end-with-axum spec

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
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/attorneys` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/attorneys/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/certificate_providers` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/certificate_providers/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/donors` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/donors/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_attorneys` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_attorneys/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_decision_rules` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_decision_rules/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_instructions` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_instructions/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_lst_choices` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_lst_choices/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_person_to_notifies` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_person_to_notifies/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_preferences` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_preferences/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_registration_applications` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_registration_applications/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_replacement_attorneys` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_replacement_attorneys/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_signatures` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_signatures/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_validities` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_validities/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_validity_additional_flags` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_validity_additional_flags/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_validity_fired_rules` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_validity_fired_rules/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpas` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpas/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/openapi.yaml` | GET |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/person_to_notifies` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/person_to_notifies/{id}` | GET, PATCH, PUT, DELETE |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/replacement_attorneys` | GET, POST |
| `/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/replacement_attorneys/{id}` | GET, PATCH, PUT, DELETE |

The crate serves the full contract, with every field, at
`/api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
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
