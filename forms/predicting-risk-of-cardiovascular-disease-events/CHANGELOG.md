# Changelog — Predicting Risk of Cardiovascular Disease Events (PREVENT)

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Predicting Risk of Cardiovascular Disease Events (PREVENT)** form.

## [Unreleased]

### Added
- 10- and 30-year risk of ASCVD and heart failure in both reports and the PDF.
- `FLAG-RANGE-001`, `FLAG-INCOMPLETE-001`, `FLAG-INCOMPLETE-002` and `FLAG-MODEL-001`.
- `examples/engine-checks.cjs` covering out-of-range inputs, multi-factor rules, and all safety flags to 100.0% line coverage on both engines.

### Changed
- The risk is now the published AHA PREVENT base equations. Before, it was an invented
  points table, and 30-year risk was 2.5 times 10-year risk.
- No result with an unanswered input, with known CVD, or outside the published limits.
  No 30-year risk above age 59.

### Deprecated
- _Pending._

### Removed
- _Pending._

### Fixed
- _Pending — record corrections to scoring rules, schema fixes, front-end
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
