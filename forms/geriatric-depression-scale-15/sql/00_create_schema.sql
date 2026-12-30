-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS geriatric_depression_scale_15;

COMMENT ON SCHEMA geriatric_depression_scale_15 IS
    'Namespace for the Geriatric Depression Scale — Short Form (GDS-15) form''s tables, functions and domains.';
