-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS audit_alcohol_use_disorders_identification_test;

COMMENT ON SCHEMA audit_alcohol_use_disorders_identification_test IS
    'Namespace for the WHO AUDIT — Alcohol Use Disorders Identification Test form''s tables, functions and domains.';
