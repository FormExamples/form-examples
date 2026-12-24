# SQL migrations

PostgreSQL 19 with Liquibase SQL format for version-controlled database
migrations. Each form owns its own schema under `forms/<slug>/sql/`.

The SQL migrations are the **source of truth for data shape**. XML, FHIR R5,
Protocol Buffers, and OpenAPI representations are all generated from them
(see `spec.md` §3.1).

Slug: sql

- Search pattern: `forms/*/sql/*.sql`

## Migration file naming

Two-digit, zero-padded sequence numbers with `_create_table_<name>.sql`
(and analogous `_create_function_<name>.sql`) bodies. Foreign-key targets
are created before referencing tables.

```
sql/
  00_create_extensions.sql                            # Required PostgreSQL extensions (pgcrypto)
  00_create_schema.sql                         # The form's own schema (bin/sql-schema-namespace)
  01_create_function_set_updated_at.sql        # Trigger function for updated_at
  02_create_table_patient.sql                  # Shared patient table
  03_create_table_clinician.sql                # Clinician identity (optional, per form)
  04_create_table_<form_snake_case>.sql        # Assessment header / encounter
  05_create_table_assessment_<section>.sql     # One per body-system / wizard step
  ...
  90_create_table_grade.sql                    # Computed scoring / grading result
  91_create_table_grading_fired_rule.sql       # Rules that fired during grading
  92_create_table_grading_additional_flag.sql  # Safety-critical flags
```

Each form must have `00_create_extensions.sql` as the first migration so that
`pgcrypto` (for `gen_random_uuid()`) is available before any table is created.
`bin/test-form` asserts that `00_create_extensions.sql` exists.

## Form schema

Every form's tables, functions and domains live in a Postgres schema named for
the form: the slug in snake_case, created by `sql/00_create_schema.sql`. Every
reference to the form's own objects is qualified with it, per
[`spec/form-namespacing/`](../spec/form-namespacing/):

```sql
CREATE TABLE <form_snake_case>.patient (...);
    ... REFERENCES <form_snake_case>.patient(id) ...
CREATE INDEX patient_name_index ON <form_snake_case>.patient (family_name);
COMMENT ON COLUMN <form_snake_case>.patient.id IS '...';
    EXECUTE FUNCTION <form_snake_case>.set_updated_at();
```

Write new SQL unqualified if that is easier, then run
`bin/sql-schema-namespace <slug>`: it writes `00_create_schema.sql` and
qualifies every reference, outside string literals, comments and `$$` bodies.
`bin/sql-schema-namespace --check --all` is the CI drift detector. The
examples below are unqualified for brevity.

## Schema conventions

- UUIDv4 primary keys via `gen_random_uuid()` (from `pgcrypto`)
- `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`, maintained by the `set_updated_at()` trigger
- Foreign keys cascade on delete (`ON DELETE CASCADE`) within a form's own schema; foreign keys to shared tables use `ON DELETE RESTRICT`
- `CHECK` constraints for enum-style values
- Comprehensive `COMMENT ON TABLE` and `COMMENT ON COLUMN` for every table and column
- snake_case column names, matching the Rust/sqlx entity fields
- Strings use `TEXT`; avoid `VARCHAR(n)` unless a hard length constraint is enforced
- Monetary values use `NUMERIC`, never `FLOAT`

Canonical first four fields:

```sql
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
deleted_at TIMESTAMPTZ DEFAULT NULL,
```

Canonical comments:

```sql
COMMENT ON COLUMN grading_additional_flag.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN grading_additional_flag.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN grading_additional_flag.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN grading_additional_flag.deleted_at IS
    'Timestamp when this row was deleted.';
```

## Liquibase SQL format

Each migration file uses Liquibase SQL changelog format with a `--changeset`
line and a matching `--rollback` for every change:

```sql
--liquibase formatted sql

--changeset author:1
CREATE TABLE example (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);
--rollback DROP TABLE example;
```

## Required extensions

The `00_create_extensions.sql` file enables every extension the form's schema depends
on. The default minimum is `pgcrypto`:

```sql
--liquibase formatted sql

--changeset author:1
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
--rollback DROP EXTENSION IF EXISTS "pgcrypto";
```

## Trigger pattern

Define the trigger function once in an early migration and apply a trigger
per table. Each `CREATE` is paired with a matching `--rollback`:

```sql
--liquibase formatted sql

--changeset author:1
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
--rollback DROP FUNCTION IF EXISTS set_updated_at();

--changeset author:2
CREATE TRIGGER trigger_set_updated_at
    BEFORE UPDATE ON <table_name>
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
--rollback DROP TRIGGER IF EXISTS trigger_set_updated_at ON <table_name>;
```


## Comments

Parse every CREATE TABLE and its columns.

Scan the same file for existing COMMENT ON TABLE <name> and COMMENT ON COLUMN <name>.<col> entries.
 
Appends only the missing comments at end of file — hand-crafted comments (e.g. framingham's clinically-accurate patient comments) are preserved exactly.

Comment text comes from a heuristic, ordered by specificity:

1. Known columns: id → "Primary key UUID, auto-generated.", created_at / updated_at / deleted_at / status → stock phrasing.
2. FK columns: "Foreign key to the <target> table."
3. CHECK IN (…) columns: humanized name + "One of: v1, v2, …."
4. Fallback: humanized snake_case (with ~50 acronyms like NHS, GCS, ECG, COPD, SpO2 preserved in caps).

## Verify

Syntax-check every form's SQL migrations (dry-run against a PostgreSQL
instance):

```sh
for f in forms/*/sql/*.sql; do
  psql -f "$f" --set ON_ERROR_STOP=1
done
```

For a per-form apply-and-rollback smoke test (requires a fresh database):

```sh
for d in forms/*/sql; do
  createdb test_migrations_$$
  for f in "$d"/*.sql; do
    psql -d test_migrations_$$ -f "$f" --set ON_ERROR_STOP=1 || echo "FAIL: $f"
  done
  dropdb test_migrations_$$
done
```
