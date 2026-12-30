-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS pressure_ulcer_staging_and_push_tool;

COMMENT ON SCHEMA pressure_ulcer_staging_and_push_tool IS
    'Namespace for the Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool form''s tables, functions and domains.';
