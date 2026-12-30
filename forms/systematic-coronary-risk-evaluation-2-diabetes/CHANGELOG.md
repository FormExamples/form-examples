# Changelog — SCORE2-Diabetes

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **SCORE2-Diabetes** form.

## [Unreleased]

### Added
- Published-reference, partly answered, and type 1 personas; tests of all sixteen published examples.
- `examples/engine-checks.cjs` covering out-of-range age/diagnosis eligibility checks, the `high` risk band, and remaining screening/medication/CVD-history flags to 100.0% line coverage on both engines.

### Changed
- The 10-year risk now comes from the published SCORE2-Diabetes equation, recalibrated to the four European risk regions. Before, the category was the highest level among the fired rules, so a man at 22.4 % could be shown as low risk.
- Categories follow the ESC 2023 guideline: low below 5 %, moderate 5-9.9 %, high 10-19.9 %, very high 20 % or more, or established cardiovascular disease or severe target-organ damage.
- The percentage is withheld until every input is answered, and outside type 2 diabetes and ages 40-79. An incomplete assessment shows "Incomplete", or a provisional category when the answers already reach one. New flags: `FLAG-RANGE-001`, `FLAG-INCOMPLETE-001`, `FLAG-CVD-002`.
- The fired rules are shown as clinical findings and no longer set the category.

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
