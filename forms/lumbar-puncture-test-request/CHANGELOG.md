# Changelog — Lumbar Puncture Test Request

All notable changes to this form (schema, scoring engine, front-ends, and
back-end) are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

Cross-cut changes that affect every form (Lily refactor passes, generator
upgrades, repo-wide convention shifts) live in the root `CHANGELOG.md`; this
file only records changes scoped to the **Lumbar Puncture Test Request** form.

## [Unreleased]

### Added
- `examples/engine-checks.cjs` covering plausible/other/mismatch/unspecified appropriateness rules, raised-ICP contraindication without `ctHeadStatus === 'done-normal'`, borderline (`40-49`) and low (`<40`) platelets, high INR, bleeding disorder, antiplatelet agent, local skin infection, conditional missing `anticoagulantAgent` / `antiplateletAgent`, negative INR/platelet rejection, SAH/CNS-infection/reduced-consciousness triage rules, and Axis C mandatory-field omissions.

### Fixed
- Require all mandatory Axis C booking fields (`completenessPercent === 100`) before recommending `accept` (yielding `query-referrer` when incomplete while preserving `reject` and urgent/emergency triage escalations).
- Contraindicate suspected raised intracranial pressure whenever `ctHeadStatus !== 'done-normal'` (including `'not-required'`).
- Require `anticoagulantAgent` when `takingAnticoagulant` is ticked, `antiplateletAgent` when `takingAntiplatelet` is ticked, and non-negative numeric values for `inr` and `plateletCount`; route `scoreAppropriateness` through `appropriatenessBand` on both HTML and Svelte engines.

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
