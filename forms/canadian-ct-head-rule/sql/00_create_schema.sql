-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS canadian_ct_head_rule;

COMMENT ON SCHEMA canadian_ct_head_rule IS
    'Namespace for the Canadian CT Head Rule form''s tables, functions and domains.';
