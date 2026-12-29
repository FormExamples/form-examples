# Changelog — Echocardiogram Test Result

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Echocardiogram Test Result** form.

## [Unreleased]

### Added
- _Pending — record new fields, new fired-rule categories, new schema columns,
  new front-end steps, new clinical references, new examples, etc._

### Changed
- _Pending — record schema migrations, scoring-engine behaviour changes,
  re-banding of composite risk, front-end UX changes, breaking renames._

### Deprecated
- _Pending._

### Removed
- _Pending._

### Fixed
- Require recognized `echoType`, `studyQuality`, LV assessment (`lvFunction`
  or valid `lvEjectionFractionPercent` `0`–`100`), valid numeric bounds for
  optional `LVIDd` and `PASP` (`0`–`200`), all four valve grades, explicit
  `normalStudy` (or an abnormal finding / quality limitation),
  `findingsNarrative`, and `impression` before returning a normal result; let
  raised abnormal findings take precedence over `studyQuality === 'poor'`;
  withhold `abnormalitySeverity` on inconclusive studies; hide "Normal study"
  in report/PDF finding lists unless `resultClassification === 'normal'`;
  regenerate persona FHIR bundles and dashboard samples; and add
  `examples/engine-checks.cjs` bringing both HTML and Svelte engine coverage
  to 100.0%.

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
