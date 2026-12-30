# Changelog — Holter Monitor Test Result

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Holter Monitor Test Result** form.

## [Unreleased]

### Added
- `examples/engine-checks.cjs` covering SVT (`R-SEV-MODERATE-02`, `F-ABNORMAL-ACTION-001`), high ventricular ectopy (`R-SEV-MODERATE-03`), symptom-rhythm correlation (`R-SEV-MINOR-01`, `R-FU-RECOMMENDED-03`), `predominantRhythm === 'atrial-fibrillation'` without checkbox, inadequate (`< 50%`) and borderline (`50-69%`) recordings (`R-CLASS-INCONCLUSIVE-01`, `R-SEV-NONE-02`, `R-FU-RECOMMENDED-02`, `F-INADEQUATE-RECORDING-001`), abnormal finding preserved over `< 50%` analysed recording, `normalStudy: false` normal path (`R-CLASS-NORMAL-02`), missing mean heart rate (`F-MISSING-MEASUREMENT-001`), invalid numeric bounds, and required conclusion omissions (`monitorType`, `analysedPercent`, `predominantRhythm`, `meanHeartRateBpm`, `findingsNarrative`, `impression`).

### Fixed
- Preserve abnormal findings over `analysedPercent < 50` so an inadequate recording cannot hide an arrhythmia as `inconclusive`.
- Withhold `abnormalitySeverity` (`''`) on `inconclusive` studies instead of reporting `'none'`.
- Include `predominantRhythm === 'atrial-fibrillation'` and `symptomRhythmCorrelation` in `hasAnyAbnormalFinding` (and `predominantRhythm === 'atrial-fibrillation'` in `R-SEV-MODERATE-01`) so Axis A agrees with Axis B.
- Require `monitorType` and valid `analysedPercent` (`0..100`) and `meanHeartRateBpm` (`1..400`) bounds before reporting `normal`; remove unreachable `R-FU-URGENT-01` and `deriveRecommendation` fallback branches on both HTML and Svelte engines.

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
