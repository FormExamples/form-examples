# Changelog — Ultrasound Test Request

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Ultrasound Test Request** form.

## [Unreleased]

### Added
- `examples/engine-checks.cjs` covering unspecified, plausible, `other`, and mismatched appropriateness pairings, bladder prep cautions, red flags, and incomplete-request triage/recommendation paths to 100.0% line coverage on both engines.

### Changed
- _Pending — record schema migrations, scoring-engine behaviour changes,
  re-banding of composite risk, front-end UX changes, breaking renames._

### Deprecated
- _Pending._

### Removed
- _Pending._

### Fixed
- Require `completenessPercent === 100` before returning `accept`, preserve `redirect` on `limited` suitability when incomplete, raise `F-INCOMPLETE-REQUEST-001` (medium) naming missing mandatory fields, withhold `triageTier` / `targetTimeframe` (`R-TRIAGE-UNSPECIFIED`) when `triage.urgency` is blank and no red flag fires, align HTML flag priority sorting with Svelte, and remove the unused `appropriatenessBand` / `appropriatenessBandFromScore` helper.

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
