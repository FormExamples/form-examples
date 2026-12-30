-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS pasi_psoriasis_area_and_severity_index;

COMMENT ON SCHEMA pasi_psoriasis_area_and_severity_index IS
    'Namespace for the PASI — Psoriasis Area and Severity Index form''s tables, functions and domains.';
