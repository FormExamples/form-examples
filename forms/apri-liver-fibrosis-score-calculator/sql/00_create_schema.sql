-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS apri_liver_fibrosis_score_calculator;

COMMENT ON SCHEMA apri_liver_fibrosis_score_calculator IS
    'Namespace for the APRI — AST-to-Platelet Ratio Index Calculator form''s tables, functions and domains.';
