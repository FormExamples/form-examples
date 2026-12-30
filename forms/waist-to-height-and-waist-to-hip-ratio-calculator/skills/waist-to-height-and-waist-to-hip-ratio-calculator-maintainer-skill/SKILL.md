---
name: waist-to-height-and-waist-to-hip-ratio-calculator-maintainer-skill
description: "Implementation workflow for maintaining and extending the Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator form (forms/waist-to-height-and-waist-to-hip-ratio-calculator/) — editing its spec, schema, or engine, regenerating derived artefacts, and running its verify gates. Use when implementing a change to this form's spec, SQL schema, front-end, back-end, or personas. For the repo-wide workflow, use form-examples-maintainer-skill instead."
---

# Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator — Maintainer Skill

Implementation-facing companion to `waist-to-height-and-waist-to-hip-ratio-calculator-skill` (this form's end-user concepts skill) and to `form-examples-maintainer-skill` (the repo-wide maintainer skill — read that one first for the golden rule, generators, and the full verify-gate catalogue). This skill is the one-form-scoped map.

## Directory layout

`forms/waist-to-height-and-waist-to-hip-ratio-calculator/` contains:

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

## Scoring engine

Not yet documented in this form's own `AGENTS.md`. See [`../../spec/index.md`](../../spec/index.md)
 for the scoring instrument and engine contract.

## Verify

```sh
bin/test-form waist-to-height-and-waist-to-hip-ratio-calculator
bin/test-sql-apply waist-to-height-and-waist-to-hip-ratio-calculator
bin/test-personas waist-to-height-and-waist-to-hip-ratio-calculator
bin/test-e2e --html waist-to-height-and-waist-to-hip-ratio-calculator
```

## See also

- [`../../AGENTS.md`](../../AGENTS.md) — this form's agent instructions.
- [`../../spec/index.md`](../../spec/index.md) — living domain spec.
- [`../../tasks.md`](../../tasks.md) — task tracking.
- [`../../../../AGENTS.md`](../../../../AGENTS.md) — repo-wide tool catalogue and verify gates.
