# Changelog — Hematology Assessment

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Hematology Assessment** form.

## [Unreleased]

### Added
- `examples/engine-checks.cjs` covering `FLAG-CBC-002` (severe leukopenia `WBC < 1.0`), `FLAG-CBC-003` (polycythemia `Hb > 18.5`), `FLAG-CBC-006` (severe leukocytosis `WBC > 30.0`), core CBC omissions (`hemoglobin`, `whiteBloodCellCount`, `plateletCount` withholding `normal` as `draft`), provisional higher abnormality when a core count is missing, and `gradeAssessment()`.

### Fixed
- Updated `spec/index.md` §5 artefact table to reflect implemented HTML and SvelteKit front-ends.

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
