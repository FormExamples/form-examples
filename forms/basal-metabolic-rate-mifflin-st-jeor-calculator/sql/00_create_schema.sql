-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS basal_metabolic_rate_mifflin_st_jeor_calculator;

COMMENT ON SCHEMA basal_metabolic_rate_mifflin_st_jeor_calculator IS
    'Namespace for the Basal Metabolic Rate (Mifflin-St Jeor) & TDEE Calculator form''s tables, functions and domains.';
