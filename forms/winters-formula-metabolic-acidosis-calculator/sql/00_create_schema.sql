-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS winters_formula_metabolic_acidosis_calculator;

COMMENT ON SCHEMA winters_formula_metabolic_acidosis_calculator IS
    'Namespace for the Winter''s Formula Calculator for Metabolic Acidosis form''s tables, functions and domains.';
