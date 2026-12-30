-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS modified_rankin_scale;

COMMENT ON SCHEMA modified_rankin_scale IS
    'Namespace for the Modified Rankin Scale (mRS) for Neurologic Disability form''s tables, functions and domains.';
