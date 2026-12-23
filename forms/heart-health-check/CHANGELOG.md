# Changelog — Heart Health Check

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Heart Health Check** form.

## [Unreleased]

### Added
- Personas for a patient outside the QRISK3 age range and a partly answered record.

### Changed
- The form no longer shows a 10-year risk percentage, a risk category, or a heart age, and gives no statin advice. The numbers came from an invented points model and were not a QRISK3 risk. The form now records the inputs, names those still needed, and points to https://qrisk.org.
- Retired the findings `HHC-001`, `HHC-006`, and `HHC-015` and the flags `FLAG-HEART-001` and `FLAG-MED-001`, which rested on those numbers. Added `FLAG-INCOMPLETE-001`.
- `HHC-017` and `FLAG-DM-001` need the treatment question answered "no"; an unanswered question no longer counts as "no".
- The dashboards show the input status in place of the risk columns.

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
