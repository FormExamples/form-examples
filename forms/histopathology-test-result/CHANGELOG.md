# Changelog — Histopathology Test Result

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Histopathology Test Result** form.

## [Unreleased]

### Added
- `examples/engine-checks.cjs` covering high-grade / nodal / metastatic malignancy (`R-SEV-MAJOR-02`), inadequate and suboptimal specimens (`R-CLASS-INCONCLUSIVE-01/02`, `R-SEV-NONE-02`, `R-FU-RECOMMENDED-02`, `F-INADEQUATE-TECHNIQUE-001`), close margin and lymphovascular invasion without malignancy (`R-CLASS-ABNORMAL-02`, `R-SEV-MINOR-01`, `R-FU-RECOMMENDED-01`), involved margin without malignancy (`F-ABNORMAL-ACTION-002`), missing pT stage (`F-MISSING-MEASUREMENT-001`), custom `reportingCategory`, structured tumour fields without `malignancyPresent`, and required conclusion omissions (`specimenType`, `specimenSite`, `specimenAdequacy`, `microscopicDescription`, `diagnosis`, `impression`).

### Fixed
- Preserve confirmed malignancy and other abnormal findings over `specimenAdequacy === 'inadequate'` so an inadequate specimen cannot hide malignancy as `inconclusive`.
- Withhold `abnormalitySeverity` (`''`) on `inconclusive` studies instead of reporting `'none'`.
- Require `specimenType` and `specimenSite` before reporting `normal`, include structured tumour fields (`tumourType`, `histologicalGrade`, `tnmPt`/`tnmPn`/`tnmPm`) in `hasAnyAbnormalFinding`, and remove unreachable branches in `deriveRecommendation` on both HTML and Svelte engines.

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
