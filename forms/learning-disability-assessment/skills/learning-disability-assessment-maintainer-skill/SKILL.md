---
name: learning-disability-assessment-maintainer-skill
description: "Implementation workflow for maintaining and extending the Learning Disability Assessment form (forms/learning-disability-assessment/) — editing its spec, schema, or engine, regenerating derived artefacts, and running its verify gates. Use when implementing a change to this form's spec, SQL schema, front-end, back-end, or personas. For the repo-wide workflow, use form-examples-maintainer-skill instead."
---

# Learning Disability Assessment — Maintainer Skill

Implementation-facing companion to `learning-disability-assessment-skill` (this form's end-user concepts skill) and to `form-examples-maintainer-skill` (the repo-wide maintainer skill — read that one first for the golden rule, generators, and the full verify-gate catalogue). This skill is the one-form-scoped map.

## Directory layout

`forms/learning-disability-assessment/` contains:

| Subdirectory | Role |
| --- | --- |
| `sql` | source of truth |
| `xml` | generated |
| `fhir` | generated |
| `protobuf` | generated |
| `openapi` | generated |
| `front-end-with-html` | HTML + Lily (wizard + dashboard) |
| `front-end-with-svelte` | SvelteKit (wizard + dashboard) |
| `back-end-with-axum` | Rust + Axum JSON API |

Generated artefacts (`xml`, `fhir`, `protobuf`, `openapi`, the Axum setup script, `CHANGELOG.md`, `examples/assessment.json`) are never hand-edited — regenerate them instead; see the tool catalogue in [`/AGENTS.md`](../../../../AGENTS.md).

## Scoring system

- **Instrument**: NHS England Annual Health Check, with the form's own ten-item adaptive-functioning rating
- **Range**: Mild / Moderate / Severe / Profound
- **Engine files**: `types.ts`, `ld-grader.ts`, `rules.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `ld-grader.test.ts`

## Verify

```sh
bin/test-form learning-disability-assessment
bin/test-sql-apply learning-disability-assessment
bin/test-personas learning-disability-assessment
bin/test-e2e --html learning-disability-assessment
```

## See also

- [`../../AGENTS.md`](../../AGENTS.md) — this form's agent instructions.
- [`../../spec/index.md`](../../spec/index.md) — living domain spec.
- [`../../tasks.md`](../../tasks.md) — task tracking.
- [`../../../../AGENTS.md`](../../../../AGENTS.md) — repo-wide tool catalogue and verify gates.
