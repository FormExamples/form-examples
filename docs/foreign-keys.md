# Foreign-key audit (`forms/*/sql/`)

Audit date: 2026-12-30. Covers the 383 forms there were on that date, under `forms/*/sql/[0-9]*.sql`.

## Method

Every `CREATE TABLE` statement in every numbered SQL migration (`[0-9]*.sql`) was parsed across multi-line column definitions to locate every column matching `*_id` without an inline `REFERENCES` clause or table-level `FOREIGN KEY (...)` constraint. Subsequent `ALTER TABLE ... ADD CONSTRAINT ... FOREIGN KEY` migrations in the same form's `sql/` directory were then checked for deferred constraints.

## Summary

- **Forms scanned**: 383
- **Inline or `ALTER TABLE` foreign keys verified**: every relational UUID `*_id` column except 1 intentional polymorphic column
- **Unreferenced `*_id` columns remaining**: 732 across 373 forms, classified below

| Category | Count | Decision |
| --- | --- | --- |
| Deferred FK added by later `ALTER TABLE` migration | 2 | **Already enforced** in PostgreSQL (listed below for traceability) |
| Intentional polymorphic UUID reference | 1 | **Keep unreferenced**; documented in SQL `COMMENT ON COLUMN` |
| Engine / standard string code identifiers (`rule_id`, `flag_id`, `criterion_id`, `national_health_id`, `subject_id`) | 729 | **Keep unreferenced**; these are immutable text codes, not foreign keys to SQL tables |

## Detailed per-form decisions (UUID columns)

### Deferred foreign keys (already enforced via `ALTER TABLE`)

1. **`objectives-and-key-results-tracker` — `participant.okr_objective_id` (`UUID NOT NULL`)**
   - Declared in `sql/03_create_table_participant.sql` before `okr_objective` exists; foreign key is enforced via `ALTER TABLE` in `sql/04_create_table_okr_objective.sql`.
   - **Decision**: Keep as-is (enforced by PostgreSQL).
2. **`united-kingdom-lasting-power-of-attorney-for-financial-decisions` — `person.address_id` (`UUID`)**
   - Declared in `sql/02_create_table_person.sql` before `address` exists; foreign key `person_address_id_fkey` is enforced via `ALTER TABLE` in `sql/03_create_table_address.sql`.
   - **Decision**: Keep as-is (enforced by PostgreSQL).

### Polymorphic UUID column (intentionally unreferenced)

3. **`united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions` — `lpa_signature.signer_id` (`UUID`)**
   - Declared in `sql/15_create_table_lpa_signature.sql`. The column's own SQL comment states: *"UUID of the signer in the corresponding role table (donor, certificate_provider, attorney, replacement_attorney). Not foreign-keyed because the referent table varies by role."*
   - **Decision**: Keep unreferenced; polymorphic across four role tables (`signer_role` discriminator).

### Non-UUID string code identifiers (not foreign keys)

| Column | SQL types | Forms | Meaning |
| --- | --- | --- | --- |
| `flag_id` | `VARCHAR(30..80)`, `TEXT` | 367 | Stable engine flag code (e.g. `F-INCOMPLETE-REPORT-001`, `FLAG-BP-001`) |
| `rule_id` | `VARCHAR(20..80)`, `TEXT` | 360 | Stable engine rule code (e.g. `R-CLASS-NORMAL-01`, `RX-CMP-001`) |
| `criterion_id` | `VARCHAR(5)` | 1 (`uk-nhs-digital-technology-assessment-criteria`) | DTAC section criterion code |
| `national_health_id` | `TEXT` | 1 (`medical-information-form-for-air-travel`) | External national health identifier (e.g. NHS number) |
| `subject_id` | `VARCHAR(100)` | 1 (`patient-reported-outcome-measures`) | External pseudonymous study/subject identifier |

**Decision**: None of these string code columns refer to a SQL table; no `REFERENCES` constraint should be added.
