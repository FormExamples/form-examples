# Plan: Medical Language Speaking Assessment for English

## Current status

Design spec complete. Implementation pending.

## Scoring engine

The speaking grader scores each role-play on four linguistic criteria (Intelligibility, Fluency, Appropriateness of Language, Resources of Grammar & Expression) and five clinical communication indicators (Relationship-building, Understanding patient's perspective, Providing structure, Information-gathering, Information-giving), the first four rated 0-6 and the last five 0-3 per OET guidance. The raw total (0-39) is scaled in a straight line to 0-500, which is this form's own conversion, and mapped to grade bands A through E. Flagged issues surface candidates failing on a single criterion despite adequate aggregate score, which is a recognized pattern requiring examiner review.

## Future enhancements

- Add input validation with Zod schemas
- Add accessibility audit (axe-core)
- Add end-to-end tests with Playwright
- Add form autosave to localStorage
- Add internationalization (i18n) support
- Add backend database migrations and seed data
- Clinical safety case documentation
- User acceptance testing with language examiners
