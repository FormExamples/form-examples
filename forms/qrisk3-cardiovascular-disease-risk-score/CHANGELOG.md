# Changelog — QRISK3 Cardiovascular Disease Risk Score

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **QRISK3 Cardiovascular Disease Risk Score** form.

## [Unreleased]

### Added
- Personas for an ineligible patient and a partly answered record.

### Changed
- The form no longer shows a QRISK3 percentage, risk band, or heart age, and gives no statin advice. The number came from a substitute formula and was not a QRISK3 risk. The form now records the inputs, checks eligibility and completeness, and points to https://qrisk.org.
- Removed the flags `F-STATIN-OFFER-001` and `F-HIGH-RISK-001`. `F-INCOMPLETE-ASSESSMENT-001` now names every unanswered QRISK3 input and is not raised for an ineligible patient.
- The dashboards show the input status and flag count in place of the risk columns.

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
