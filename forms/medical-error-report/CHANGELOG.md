# Changelog — Medical Error Report

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Medical Error Report** form.

## [Unreleased]

### Added
- `examples/engine-checks.cjs` covering all previously uncovered flags (`FLAG-DEATH-001`, `FLAG-DISABILITY-001`, `FLAG-PREVENT-001`, `FLAG-RECUR-001`, `FLAG-SIMILAR-001`, `FLAG-HANDOVER-001`, `FLAG-STAFF-001`, `FLAG-SAFEGUARD-001`, `FLAG-CORONER-001`, `FLAG-RCA-001`) and conditional outcome, duty-of-candour, and contributing-factor omissions.

### Fixed
- Removed the unreachable `try/catch` around pure rule evaluation in `error-grader.js` and `error-grader.ts`; updated `spec/index.md` §5 artefact table.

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
