# Plan: Prenatal Assessment

## Current status

Implemented. Patient form, clinician dashboard, and Rust backend all created.

## Scoring engine

The example adds points for obstetric and medical history, pregnancy details,
symptoms, vital signs, laboratory findings, lifestyle and mental health.
Its [four risk bands](spec/index.md) run from Low to Very high. Missing
required answers prevent a Low result and make Moderate and High provisional.

## Future enhancements

- Add input validation with Zod schemas
- Add accessibility audit (axe-core)
- Add end-to-end tests with Playwright
- Add form autosave to localStorage
- Add internationalization (i18n) support
- Add backend database migrations and seed data
- Clinical safety case documentation
- User acceptance testing with clinical staff
