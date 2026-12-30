-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS bisap_score_for_pancreatitis_mortality;

COMMENT ON SCHEMA bisap_score_for_pancreatitis_mortality IS
    'Namespace for the BISAP Score for Acute Pancreatitis Mortality form''s tables, functions and domains.';
