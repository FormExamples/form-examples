-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS canadian_c_spine_rule;

COMMENT ON SCHEMA canadian_c_spine_rule IS
    'Namespace for the Canadian C-Spine Rule form''s tables, functions and domains.';
