# Changelog — Model for End-Stage Liver Disease (MELD) Score

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Model for End-Stage Liver Disease (MELD) Score** form.

## [Unreleased]

### Added
- `examples/engine-checks.cjs` covering missing unit/dialysis/sex gates and independent safety-flag retention while a score is withheld.

### Changed
- _Pending — record schema migrations, scoring-engine behaviour changes,
  re-banding of composite risk, front-end UX changes, breaking renames._

### Deprecated
- _Pending._

### Removed
- _Pending._

### Fixed
- Require `bilirubinUnit`, `creatinineUnit`, positive lab values, dialysis status (`dialysisSessionsPastWeek` and `cvvhd24h` when neither confirms dialysis), and `sex` (`female` or `male`) for MELD 3.0 before computing a score; retain independent dialysis, hyponatraemia, and coagulopathy flags when a score is withheld; and remove the unreachable `classifyBand` fallback on both HTML and Svelte engines.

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
