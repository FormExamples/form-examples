# Plan: Heart Health Check

## Current status

Implemented. Patient form (HTML and SvelteKit), clinician dashboard (HTML and SvelteKit), Rust backend, and SQL migrations all created.

## Scoring engine

The form does not calculate a cardiovascular risk. The grader checks the QRISK3 inputs, evaluates the HHC findings, and raises the clinical flags. The QRISK3 percentage waits for a licence decision.

## Future enhancements

- Add input validation with Zod schemas
- Add accessibility audit (axe-core)
- Add end-to-end tests with Playwright
- Add form autosave to localStorage
- Add internationalization (i18n) support
- Clinical safety case documentation
- User acceptance testing with clinical staff
- GDPR data processing impact assessment
