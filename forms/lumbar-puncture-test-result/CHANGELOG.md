# Changelog — Lumbar Puncture Test Result

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Lumbar Puncture Test Result** form.

## [Unreleased]

### Added
- `examples/engine-checks.cjs` covering heavily blood-stained tap (`R-CLASS-INCONCLUSIVE-01`, `R-SEV-NONE-02`, `R-FU-RECOMMENDED-02`, `F-INADEQUATE-TECHNIQUE-001`), abnormal CSF appearances (`cloudy`, `turbid`, `xanthochromic`), isolated `oligoclonalBands: 'positive'` (`F-UNEXPECTED-FINDING-001`, `R-SEV-MINOR-01`, `R-FU-RECOMMENDED-03`), `pleocytosis` / `raisedProtein` reporting categories, `xanthochromia: 'positive'` (`F-URGENT-REFERRAL-001`), missing white cell count on meningitis pattern (`F-MISSING-MEASUREMENT-001`), negative CSF count/biochemistry rejection, and required conclusion omissions (`csfAppearance`, `csfWhiteCellCount`, `csfProteinGL`, `csfGlucoseMmolL`, `findingsNarrative`, `impression`).

### Fixed
- Classify a heavily blood-stained tap (`csfAppearance === 'blood-stained'` with `csfRedCellCount > 100000`) without critical/abnormal findings as `inconclusive` (withholding `abnormalitySeverity` as `''`), instead of silently classifying it as `normal`.
- Include non-clear abnormal appearances (`cloudy`, `turbid`, `xanthochromic`) in `hasAnyAbnormalFinding` and `gradeSeverity` so they cannot classify as `normal`.
- Require `findingsNarrative` and valid non-negative numeric bounds for CSF white cell count, protein, and glucose before reporting `normal`; remove unreachable `R-FU-URGENT-01` and `deriveRecommendation` fallback branches on both HTML and Svelte engines.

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
