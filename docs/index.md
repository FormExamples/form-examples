# Documentation

Guides for the medical-forms monorepo. Start with the root
[`README.md`](../README.md) for the what, [`spec.md`](../spec.md) for the
system contract, and [`CONTRIBUTING.md`](../CONTRIBUTING.md) for how to work in
the repo.

## Guides

- [Architecture](architecture.md) — the big picture; pointer to the full
  [arc42](../arc42/) architecture document.
- [Data model](data-model.md) — the per-form relational schema, shared
  `patient`/`clinician` entities, grading tables, and conventions.
- [Generator pipeline](generator-pipeline.md) — how SQL becomes XML, FHIR R5,
  Protocol Buffers, OpenAPI, and the Axum setup script.
- [Scoring engines](scoring-engines.md) — the pure grading-engine pattern and
  how the HTML, Svelte, and Rust implementations stay in agreement.
- [Questions for clinical review](clinical-review.md) — what a clinician or the
  maintainer still needs to decide about the scores.
- [Clinical promotion and release sequence](clinical-promotion.md) — per-form
  promotion checklist and release-sequence gate required before real-patient use.
- [Published clinical instruments](instruments.md) — catalogue of forms named
  after published clinical instruments, reference-case status, and reuse terms.
- [Clinical and engineering glossary](glossary.md) — shared clinical,
  regulatory, and monorepo terminology.
- [Foreign-key audit](foreign-keys.md) — fleet-wide audit of `*_id`
  columns across the 383 SQL schemas there were on 2026-12-30.
- [Lily Design System](lily.md) — the headless HTML and Svelte UI contracts and
  the sync/refactor/status tooling.
- [Back end](back-end.md) — the Rust + axum + axa + sqlx JSON API, one crate per form.
- [Privacy, browser storage, and access control](privacy-and-access.md) —
  in-memory public demo drafts, draft deletion, and connected back-end
  authentication, authorization, and audit logging.
- [Verification](verification.md) — every gate and what it proves.
- [Post-quantum cryptography](post-quantum-cryptography.md) — the crates'
  cryptographic inventory, the hybrid TLS key exchange to PostgreSQL, and what a
  deployer must configure.
- [Internationalization](i18n.md) — the message-extraction pattern and the
  English/Welsh pilot.
- [Tools reference](tools.md) — generated reference for every `bin/` tool.

## Tutorials

Hands-on, runnable walkthroughs live in [`tutorials/`](tutorials/):

1. [Quickstart](tutorials/01-quickstart.md) — run one form locally (HTML,
   Svelte, and the Axum API).
2. [Build a new form](tutorials/02-new-form.md) — end to end with a worked
   example.
3. [Author a scoring engine](tutorials/03-scoring-engine.md).
4. [The generator pipeline](tutorials/04-generator-pipeline.md).
5. [Consume the API](tutorials/05-consume-the-api.md).
6. [Customize Lily](tutorials/06-lily.md).

Every command in these tutorials points at a real `bin/` tool or `forms/`
path; `bin/test-tutorials` is a fast static check that fails if any tutorial
references a tool or path that no longer exists (doc rot).
