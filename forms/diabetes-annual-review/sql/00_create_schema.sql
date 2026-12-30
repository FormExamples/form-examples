-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS diabetes_annual_review;

COMMENT ON SCHEMA diabetes_annual_review IS
    'Namespace for the Diabetes Annual Review form''s tables, functions and domains.';
