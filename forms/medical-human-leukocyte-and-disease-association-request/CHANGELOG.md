# Changelog — Medical Human Leukocyte and Disease Association Request

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Medical Human Leukocyte and Disease Association Request** form.

## [Unreleased]

### Added
- `examples/engine-checks.cjs` covering unspecified test selection (`R-APPROP-UNSPECIFIED`), `hlaB5701` without drug/indication (`R-APPROP-03`), missing identifier count (`R-ID-3PT-02`), missing consent (`R-ID-CONSENT-01`), missing sample volume (`R-ID-VOL-02`), `urgentTesting` with and without reason (`R-TRIAGE-02`, `F-URGENT-REASON-001`), high-risk sample with description, and Axis C mandatory-field omissions.

### Fixed
- Raise `R-ID-VOL-02` (`caution`) when `sampleVolumeMl` is `null` instead of letting an unrecorded sample volume pass as `ok`.
- Require `completenessPercent === 100` before recommending `accept` (yielding `query-referrer` when any mandatory Axis C field is missing while preserving `reject` and `urgent` escalations) on both HTML and Svelte engines.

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
