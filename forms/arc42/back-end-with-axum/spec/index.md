# arc42 — back-end-with-axum spec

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
| `/api/arc42/arc42_documentation_grade_flags` | GET, POST |
| `/api/arc42/arc42_documentation_grade_flags/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/arc42_documentation_grade_rules` | GET, POST |
| `/api/arc42/arc42_documentation_grade_rules/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/arc42_documentation_grades` | GET, POST |
| `/api/arc42/arc42_documentation_grades/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/arc42_documentations` | GET, POST |
| `/api/arc42/arc42_documentations/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/architectural_decisions` | GET, POST |
| `/api/arc42/architectural_decisions/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/architectures` | GET, POST |
| `/api/arc42/architectures/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/building_blocks` | GET, POST |
| `/api/arc42/building_blocks/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/business_goals` | GET, POST |
| `/api/arc42/business_goals/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/constraint_items` | GET, POST |
| `/api/arc42/constraint_items/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/context_partners` | GET, POST |
| `/api/arc42/context_partners/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/deployment_nodes` | GET, POST |
| `/api/arc42/deployment_nodes/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/glossary_terms` | GET, POST |
| `/api/arc42/glossary_terms/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/openapi.yaml` | GET |
| `/api/arc42/quality_goals` | GET, POST |
| `/api/arc42/quality_goals/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/quality_scenarios` | GET, POST |
| `/api/arc42/quality_scenarios/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/risk_items` | GET, POST |
| `/api/arc42/risk_items/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/runtime_scenarios` | GET, POST |
| `/api/arc42/runtime_scenarios/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/stakeholders` | GET, POST |
| `/api/arc42/stakeholders/{id}` | GET, PATCH, PUT, DELETE |
| `/api/arc42/technology_decisions` | GET, POST |
| `/api/arc42/technology_decisions/{id}` | GET, PATCH, PUT, DELETE |

The crate serves the full contract, with every field, at
`/api/arc42/openapi.yaml`. `bin/openapi/generate-openapi-combined.py --check`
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
