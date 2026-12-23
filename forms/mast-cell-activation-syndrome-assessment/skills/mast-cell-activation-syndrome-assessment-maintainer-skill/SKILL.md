---
name: mast-cell-activation-syndrome-assessment-maintainer-skill
description: "Implementation workflow for maintaining and extending the Mast Cell Activation Syndrome (MCAS) Assessment form (forms/mast-cell-activation-syndrome-assessment/) — editing its spec, schema, or engine, regenerating derived artefacts, and running its verify gates. Use when implementing a change to this form's spec, SQL schema, front-end, back-end, or personas. For the repo-wide workflow, use form-examples-maintainer-skill instead."
---

# Mast Cell Activation Syndrome (MCAS) Assessment — Maintainer Skill

Implementation-facing companion to `mast-cell-activation-syndrome-assessment-skill` (this form's end-user concepts skill) and to `form-examples-maintainer-skill` (the repo-wide maintainer skill — read that one first for the golden rule, generators, and the full verify-gate catalogue). This skill is the one-form-scoped map.

## Directory layout

`forms/mast-cell-activation-syndrome-assessment/` contains:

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

- **Instrument**: symptom burden score, this form's own. It is not a published or
  validated scale, and it does not diagnose MCAS
- **Range**: 0-40: the sum of 20 symptom severities (0-3 each), capped at 40
- **Categories**: 0-10 Minimal, 11-20 Mild, 21-30 Moderate, 31-40 Severe symptom burden
- **Unanswered symptoms**: see [`spec/`](spec/index.md) §3
- **Engine files**: `types.ts`, `symptom-grader.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `symptom-grader.test.ts`

## Verify

```sh
bin/test-form mast-cell-activation-syndrome-assessment
bin/test-sql-apply mast-cell-activation-syndrome-assessment
bin/test-personas mast-cell-activation-syndrome-assessment
bin/test-e2e --html mast-cell-activation-syndrome-assessment
```

## See also

- [`../../AGENTS.md`](../../AGENTS.md) — this form's agent instructions.
- [`../../spec/index.md`](../../spec/index.md) — living domain spec.
- [`../../tasks.md`](../../tasks.md) — task tracking.
- [`../../../../AGENTS.md`](../../../../AGENTS.md) — repo-wide tool catalogue and verify gates.
