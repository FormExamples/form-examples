# Clinical and Engineering Glossary

Shared terminology used across specifications, scoring engines, schemas, and documentation in the `form-examples` monorepo.

## Clinical and scoring terms

- **Abnormality severity**: Structured severity tier emitted by diagnostic `*-test-result` engines (`none`, `minor`, `moderate`, `major`, or `''` when withheld). Withheld (`''`) when a report is incomplete or inconclusive without an established abnormal finding.
- **Additional flag (safety flag)**: An alert raised independently of the composite score or band (for example, `F-CRITICAL-RESULT-001`, `F-INCOMPLETE-REPORT-001`, `FLAG-BP-001`). Flag priorities are normalized to each form's SQL `CHECK` constraint (`low`, `medium`, `high`, and `critical` where the schema includes it; `urgent` is never emitted).
- **Appropriateness criteria**: Ordinal 1–9 score and band (`usually-appropriate`, `may-be-appropriate`, `usually-not-appropriate`) adapted from the ACR Appropriateness Criteria and RCR iRefer guidance for diagnostic imaging and procedure requests.
- **Composite grade / risk**: Overall summary classification computed deterministically from fired rules, sub-scores, or published risk equations.
- **Critical-result alert**: Safety-critical auto-escalation invariant in `*-test-result` engines requiring immediate direct clinician communication (aligned with RCPath standards for communicating critical and unexpected pathology results).
- **Deterministic scoring engine**: Pure function with no I/O, network calls, randomness, or runtime AI/LLM calls. Given the same inputs (and frozen clock where dates apply), HTML, Svelte, and Rust implementations produce identical results.
- **Fired rule**: Structured audit-trail record (`ruleId`/`id`, `axis`/`category`, `description`, and band/grade) documenting why a score, classification, or escalation occurred.
- **Incomplete assessment**: A form missing one or more answers required to support a reassuring result (`normal`, `low`, `routine`, `accept`, `likely-eligible`). Per [`spec/incomplete-assessment/`](../spec/incomplete-assessment/index.md), reassuring outputs are withheld (`''` or `null`) and an incomplete flag names the missing items; already-raised findings and urgent safety flags are preserved.
- **Inconclusive result**: A recorded diagnostic outcome (such as an insufficient or heavily contaminated specimen) indicating the test could not establish a normal or abnormal conclusion. Distinct from a blank/incomplete form; `abnormalitySeverity` is withheld (`''`) when no abnormal finding grades it.
- **Minimum retesting interval**: Evidence-based interval before repeating a laboratory assay, following Royal College of Pathologists (RCPath) and Association for Clinical Biochemistry and Laboratory Medicine (ACB) guidance.
- **Provisional result**: A raised band or risk level (`provisional: true`, displayed as "At least …") computed from partial answers when the remaining unanswered items could only keep or increase severity, never lower it to normal/low.
- **Synthetic persona**: Hand-authored, wholly fictional assessment state in `forms/<slug>/examples/personas.json` with pinned expected outputs used as a regression oracle. Contains zero real patient or personal data.

## Regulatory and standards terms

- **FHIR R5**: HL7 Fast Healthcare Interoperability Resources Release 5. Each form generates per-entity FHIR R5 JSON resources and example FHIR Bundles (`examples/fhir-bundle.json`, and `examples/personas-fhir/` for `*-test-result` forms).
- **HL7 / FHIR Bundle**: Collection of FHIR resources representing a filled assessment, patient, clinician, observations, and diagnostic report or grading summary.
- **MDCG 2019-11 Rev.1**: European Union Medical Device Coordination Group guidance on qualification and classification of software under Regulation (EU) 2017/745 (MDR).
- **NHS Number / CHI / H&C Number**: UK national patient identifiers; validated structurally in forms where relevant, always synthetic in fixtures.
- **RFC 9457**: IETF Problem Details for HTTP APIs (`application/problem+json`), used for error responses across all Axum JSON API crates.
- **SaMD (Software as a Medical Device)**: Software intended for medical purposes without being part of a hardware medical device. All forms in this repository are **unvalidated reference examples only, not for clinical use** (see [`spec/clinical-use-notice/`](../spec/clinical-use-notice/index.md)).
- **UK SMI**: UK Standards for Microbiology Investigations published by the UK Health Security Agency (UKHSA), referenced in microbiology and urinalysis result engines.

## Monorepo engineering terms

- **Axum crate (`back-end-with-axum/`)**: Per-form Rust HTTP JSON API built on `axum`, `axa`, and `sqlx` targeting PostgreSQL 19 with `#![forbid(unsafe_code)]` and hybrid post-quantum TLS (`X25519MLKEM768`).
- **Engine checks (`examples/engine-checks.cjs`)**: Supplementary deterministic assertions run alongside `examples/personas.json` by `bin/test-engine-coverage` to exercise edge-case and conditional branches on both HTML and Svelte engines.
- **Engine parity**: Verification (`bin/test-engine-parity`) proving that a form's HTML and Svelte scoring engines produce identical scores, bands, rules, and flags across all personas, blank state, and generated states.
- **Form namespacing**: Per-form isolation contract ([`spec/form-namespacing/`](../spec/form-namespacing/index.md)) covering Postgres schema names, OpenAPI `/api/<slug>/` routes, Svelte `/<slug>/` routes, browser `localStorage` keys, XML namespaces, and UUIDv5 example identifiers.
- **Lily Design System**: Headless HTML and Svelte UI component and theme system used across every form front-end.
- **Single-page wizard**: Continuous single-page questionnaire layout required for every form front-end (no multi-page route splits).
- **Source of truth (`sql/`)**: Numbered PostgreSQL Liquibase migrations per form from which XML+DTD, FHIR R5, Protocol Buffers, OpenAPI 3.1, and Axum setup scripts are generated.
