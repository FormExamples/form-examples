-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS sepsis_six_care_bundle;

COMMENT ON SCHEMA sepsis_six_care_bundle IS
    'Namespace for the Sepsis Six 1-Hour Care Bundle form''s tables, functions and domains.';
