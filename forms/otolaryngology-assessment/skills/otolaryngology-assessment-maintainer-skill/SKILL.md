---
name: otolaryngology-assessment-maintainer-skill
description: "Implementation workflow for maintaining and extending the Otolaryngology Assessment form (forms/otolaryngology-assessment/) — editing its spec, schema, or engine, regenerating derived artefacts, and running its verify gates. Use when implementing a change to this form's spec, SQL schema, front-end, back-end, or personas. For the repo-wide workflow, use form-examples-maintainer-skill instead."
---

# Otolaryngology Assessment — Maintainer Skill

Implementation-facing companion to `otolaryngology-assessment-skill` (this form's end-user concepts skill) and to `form-examples-maintainer-skill` (the repo-wide maintainer skill — read that one first for the golden rule, generators, and the full verify-gate catalogue). This skill is the one-form-scoped map.

## Directory layout

`forms/otolaryngology-assessment/` contains:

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

- **Instrument**: SNOT-22 + ENT Review of Systems
- **Range**: SNOT-22 total 0-110
- **Categories**:
  - Normal range (0-7)
  - Mild (8-20)
  - Moderate (21-50)
  - Severe (51-110)
  - Withheld while any item is unanswered (see spec §3)
- **Engine files**: `types.ts`, `snot22-grader.ts`, `rules.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `snot22-grader.test.ts`

## Verify

```sh
bin/test-form otolaryngology-assessment
bin/test-sql-apply otolaryngology-assessment
bin/test-personas otolaryngology-assessment
bin/test-e2e --html otolaryngology-assessment
```

## See also

- [`../../AGENTS.md`](../../AGENTS.md) — this form's agent instructions.
- [`../../spec/index.md`](../../spec/index.md) — living domain spec.
- [`../../tasks.md`](../../tasks.md) — task tracking.
- [`../../../../AGENTS.md`](../../../../AGENTS.md) — repo-wide tool catalogue and verify gates.
