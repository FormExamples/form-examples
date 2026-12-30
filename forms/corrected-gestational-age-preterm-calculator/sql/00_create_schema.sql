-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS corrected_gestational_age_preterm_calculator;

COMMENT ON SCHEMA corrected_gestational_age_preterm_calculator IS
    'Namespace for the Preterm Infant Corrected Gestational Age Calculator form''s tables, functions and domains.';
