# Changelog — Cytology Test Result

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Cytology Test Result** form.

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
- Require recognized `specimenType`, `specimenAdequacy`, recorded malignancy
  and dysplasia booleans, `microscopicDescription`, `cytologyResultCategory` or
  `diagnosis`, `hpvResult === 'negative'` for cervical smears, and `impression`
  before returning a normal result; treat non-diagnostic categories (`Thy1`,
  `C1`, `non-diagnostic`, `unsatisfactory`, `inadequate`) as inconclusive; let
  raised abnormal and critical findings take precedence over unsatisfactory
  adequacy; withhold severity on inconclusive specimens and `reportingCategory`
  on incomplete reports; and add `examples/engine-checks.cjs` bringing both
  HTML and Svelte engine coverage to 100.0%.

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
