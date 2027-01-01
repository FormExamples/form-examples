# Changelog — Hernia Diagnostic Evaluation

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Hernia Diagnostic Evaluation** form.

## [Unreleased]

### Added
- Initial form: a hernia diagnostic evaluation across a 14-step single-page wizard, covering
  presenting complaint and history, risk factors, visual inspection, palpation and cough impulse,
  reducibility assessment, a red-flag emergency-symptom screen, clinical classification (European
  Hernia Society type/subtype/laterality/size grade), imaging, differential diagnosis, functional
  impact, and a management plan.
- Scoring engine: a red-flag-first urgency band (`routine` / `soon` / `urgent` / `emergency`) —
  any positive red flag from step 8 forces `emergency`, mirroring how `perioperative-optimization`'s
  `insufficient-time` domain forces `defer-surgery` — plus a European Hernia Society classification
  string, and a safety-flag set (`strangulation-suspected`, `incarceration-risk`,
  `emergency-surgical-referral`, `atypical-presentation`, `occult-hernia-suspected`,
  `recurrent-hernia`, `paediatric`, `pregnancy`, `capacity-concern` (reserved), `other`) computed
  independently of the urgency band and never suppressed by a clinician override.
- `sql/` — 7 migrations: `patient`, `clinician`, `hernia_diagnostic_evaluation`,
  `hernia_diagnostic_evaluation_grade`, `hernia_diagnostic_evaluation_grade_flag`.
- Generated representations: XML+DTD, FHIR R5, Protocol Buffers, OpenAPI 3.1, Loco setup script,
  `examples/`, `llms.txt`.
- `doc/ehs-classification.md`, `doc/urgency-rules.md`, `doc/safety-case-notes.md`.

### Changed
- _Pending — record schema migrations, scoring-engine behaviour changes,
  re-banding of composite risk, front-end UX changes, breaking renames._

### Deprecated
- _Pending._

### Removed
- _Pending._

### Fixed
-- The Svelte front end now refuses a number outside its limits: its grading button did not submit the form, so the range check never ran.
 _Pending — record corrections to scoring rules, schema fixes, front-end
  regressions, FHIR mapping fixes._

### Security
- _Pending — record fixes affecting PHI handling, audit logging, or access
  control._

## Versioning policy

- **MAJOR** — incompatible schema or scoring change (renamed columns,
  re-banded grades, reshaped FHIR Bundle).
- **MINOR** — backwards-compatible additions (new optional fields, new fired
  rules that only add flags, new examples).
- **PATCH** — fixes that do not change the public contract (UI bugs, doc
  corrections, regenerated derived artefacts).

## See also

- [`spec.md`](spec.md) — living domain spec.
- [`plan.md`](plan.md) — development roadmap.
- [`tasks.md`](tasks.md) — open and completed tasks.
- [`examples/`](examples/) — filled-form JSON fixtures and FHIR Bundle samples
  used as referenced material for changelog entries.
