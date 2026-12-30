# Clinical Promotion and Release Sequence

This repository publishes **example forms only, not for clinical use**
([`spec/clinical-use-notice/`](../spec/clinical-use-notice/index.md)). Adopters
who promote a form into a clinical deployment must complete the release
sequence defined in
[`spec/clinical-promotion/`](../spec/clinical-promotion/index.md) and commit a
signed promotion record (`forms/<slug>/promotion.md`) in their deployment
repository.

## Release sequence

1. **Resolve clinical review items** — confirm no open item affects the form in
   [`clinical-review.md`](clinical-review.md) and confirm the instrument's
   licensing terms in [`instruments.md`](instruments.md).
2. **Pin and test an immutable commit** — run the automated gates (`bin/test-form`,
   `bin/test-personas`, `bin/test-engine-parity`, `bin/test-blank-assessment`,
   `bin/test-engine-sql-values`, `bin/test-e2e`, and database-backed `cargo test`)
   against the exact release commit SHA.
3. **Verify independent reference cases** — run published clinical reference
   cases kept outside `bin/test-personas --update` so automated fixture updates
   cannot silently rewrite expected clinical outcomes.
4. **Verify security and operational controls** — confirm authentication,
   record-level authorization, append-only audit logging, TLS, and PHI-free
   application logs (see [`SECURITY.md`](../SECURITY.md)).
5. **Run a backup restoration drill** — back up and restore the form's
   PostgreSQL database into a clean instance and record the verification date
   and measured recovery metrics.
6. **Record and validate the promotion checklist** — fill in the template below
   and validate it with:

```sh
bin/test-clinical-promotion --file path/to/promotion.md
```

## Promotion record template

```markdown
# Clinical Promotion Record — <form-slug>

## Intended use

Clinical setting, target population, scope boundaries, and explicit exclusions.

## Instrument version

Instrument name, version/edition, and normative citation.

## Implementation status

Implemented scope, calculation vs collection-only status, and known limitations.

## Independent reference cases

Location of independently maintained reference cases (outside
`bin/test-personas --update`), verification date, and pass summary.

## Clinical reviewer

Full name, role/credentials, organization, and sign-off date (YYYY-MM-DD).

## Instrument reuse terms

Copyright holder, licence/permission reference, and compliance notes (see
`docs/instruments.md`).

## Release commit

Immutable 40-character Git commit SHA (for example,
`0123456789abcdef0123456789abcdef01234567`).

## Incident owner

Named clinical safety / incident owner, role, and direct contact channel.

## Backup restoration evidence

Drill date (YYYY-MM-DD), target database/environment, and verified RPO/RTO
recovery evidence.
```
