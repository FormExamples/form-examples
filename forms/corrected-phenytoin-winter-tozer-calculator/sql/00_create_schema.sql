-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS corrected_phenytoin_winter_tozer_calculator;

COMMENT ON SCHEMA corrected_phenytoin_winter_tozer_calculator IS
    'Namespace for the Corrected Phenytoin Calculator (Winter-Tozer / Sheiner-Tozer) form''s tables, functions and domains.';
