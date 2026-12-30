-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS charlson_comorbidity_index;

COMMENT ON SCHEMA charlson_comorbidity_index IS
    'Namespace for the Charlson Comorbidity Index (Age-Adjusted CCI) form''s tables, functions and domains.';
