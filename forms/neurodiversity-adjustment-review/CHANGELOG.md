# Changelog — Neurodiversity Adjustment Review

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Neurodiversity Adjustment Review** form.

## [Unreleased]

### Added
- `examples/engine-checks.cjs` covering unrated adjustments, barriers, high-risk non-escalated next steps, no-next-review path, and occupational-health re-referral recommendations for 100% scoring-engine line coverage on both stacks.

### Changed
- _Pending — record schema migrations, scoring-engine behaviour changes,
  re-banding of composite risk, front-end UX changes, breaking renames._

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

## [0.1.3] - 2026-12-26

### Changed
- Updated Cargo dependencies skipping publish-age cooldown (`serde-saphyr 3.2.0`, `proc-macro-error3 3.2.0`, `async-trait 0.1.94`, and `proc-macro2 1.0.112`).

## [0.1.2] - 2026-12-26

### Changed
- Refreshed MSRV `1.99`-compatible Cargo dependencies (`thiserror 2.0.24`, `cc 1.16.0`, `croner 5.1.2`, `proc-macro2 1.0.109`, `rustix 1.1.7`, and transitive lockfile updates).

## [0.1.1] - 2026-12-26

### Changed
- Upgraded the Axum back-end crate to `axa 0.31` (`axa-test 0.22`) and MSRV `1.99`.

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
