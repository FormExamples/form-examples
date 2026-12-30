# Per-form clinical promotion and release-sequence checklist

Every form in this repository is distributed as **example only, not for clinical
use** ([`spec/clinical-use-notice/`](../clinical-use-notice/index.md)). Before
an adopter or downstream deployment promotes any individual form from example
code to use with real patients, a signed, version-controlled promotion record
MUST be recorded and verified against this specification.

## 1. Required fields

A per-form promotion record (stored as `forms/<slug>/promotion.md` in an
adopting fork or deployment repository) MUST include all nine sections below,
each populated with concrete evidence (no `TBD`, `TODO`, or placeholder text):

1. **Intended use** — clinical setting, target population, scope boundaries, and
   contraindications / exclusions (for example, age bounds or secondary
   prevention exclusions).
2. **Instrument version** — exact published instrument name, version/edition,
   and normative clinical citation or guideline reference.
3. **Implementation status** — whether the form calculates a score, collects
   inputs only, or records a clinician-assigned grade; list any known
   deviations, deferred items, or open entries in
   [`docs/clinical-review.md`](../../docs/clinical-review.md).
4. **Independent reference cases** — path or reference to worked clinical test
   cases maintained *outside* `bin/test-personas --update` (so an automated
   fixture refresh cannot silently overwrite the clinical oracle), together with
   verification date and result.
5. **Clinical reviewer** — full name, clinical role/credentials, organization,
   and sign-off date of the clinician who reviewed the form and its reference
   cases.
6. **Instrument reuse terms** — copyright/licensing status and permission or
   commercial licence reference (seeded from
   [`docs/instruments.md`](../../docs/instruments.md)).
7. **Release commit** — immutable 40-character Git commit SHA of the reviewed
   source tree.
8. **Incident owner** — named individual or on-call clinical safety role
   responsible for post-deployment defects, safety incidents, and recall
   communication, with a direct contact channel.
9. **Backup restoration evidence** — date, environment, and measured recovery
   result (RPO/RTO verification) of a live database backup-and-restore drill
   covering the form's PostgreSQL schema.

## 2. Release sequence

Before a promoted form serves real patients:

1. Close every blocking safety defect and clinical review question for the form.
2. Confirm all automated gates pass at the pinned release commit (`bin/test-form`,
   `bin/test-personas`, `bin/test-engine-parity`, `bin/test-blank-assessment`,
   `bin/test-engine-sql-values`, `bin/test-e2e`, and database-backed `cargo test`).
3. Verify independent reference cases outside `bin/test-personas --update`.
4. Confirm authentication, record-level authorization, audit logging, and
   PHI-redacted logging are enabled for the deployment (see
   [`docs/privacy-and-access.md`](../../docs/privacy-and-access.md)).
5. Complete and validate the promotion record with `bin/test-clinical-promotion`.

## 3. Conformance check

`bin/test-clinical-promotion [--file <path> | <slug>…]` checks every promotion
record found (or the specified file/slugs) and fails if:

- any of the nine required headings is missing;
- any section body is empty or contains a placeholder token (`TBD`, `TODO`,
  `FIXME`, `<...>`);
- the **Release commit** section lacks a 40-character hexadecimal Git SHA.

In this upstream example repository, zero forms are promoted for clinical use;
`bin/test-clinical-promotion` validates any present `promotion.md` files and
exits cleanly when none exist.
