-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS gad_7_anxiety_scale;

COMMENT ON SCHEMA gad_7_anxiety_scale IS
    'Namespace for the GAD-7 Generalized Anxiety Disorder Scale form''s tables, functions and domains.';
