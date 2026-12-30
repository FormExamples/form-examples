-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS flacc_paediatric_pain_scale;

COMMENT ON SCHEMA flacc_paediatric_pain_scale IS
    'Namespace for the FLACC Paediatric Pain Scale form''s tables, functions and domains.';
