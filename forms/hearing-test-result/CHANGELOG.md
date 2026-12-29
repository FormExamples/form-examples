# Changelog — Hearing Test Result

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Hearing Test Result** form.

## [Unreleased]

### Added
- `examples/engine-checks.cjs` covering every PTA severity band (`>=71` major, `41-70` moderate, `21-40` minor), `poor` reliability (`inconclusive` with and without impression), isolated `asymmetricLoss`, actionable findings without PTA, per-ear hearing-loss type/severity dropdowns, out-of-range PTA rejection, all flag branches, and required conclusion omissions (`testType`, `testReliability`, PTAs, `findingsNarrative`, `impression`).

### Fixed
- Treat any `poor` `testReliability` study without an abnormal/critical finding as `inconclusive` (even when `impression` is recorded) and withhold `abnormalitySeverity` (`''`) instead of reporting `'none'`.
- Include per-ear `hearingLossTypeRight`/`Left` and `hearingLossSeverityRight`/`Left` in `hasAnyAbnormalFinding` so structured per-ear loss cannot classify as `normal`.
- Require `testType` and valid `-10..130` dB HL PTA bounds before supporting a `normal` conclusion; remove the unreachable `deriveRecommendation` fallback on both HTML and Svelte engines.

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
