-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS lawton_iadl_scale;

COMMENT ON SCHEMA lawton_iadl_scale IS
    'Namespace for the Lawton-Brody Instrumental Activities of Daily Living (IADL) Scale form''s tables, functions and domains.';
