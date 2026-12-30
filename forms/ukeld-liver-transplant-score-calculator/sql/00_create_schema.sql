-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS ukeld_liver_transplant_score_calculator;

COMMENT ON SCHEMA ukeld_liver_transplant_score_calculator IS
    'Namespace for the UKELD — UK Model for End-Stage Liver Disease Calculator form''s tables, functions and domains.';
