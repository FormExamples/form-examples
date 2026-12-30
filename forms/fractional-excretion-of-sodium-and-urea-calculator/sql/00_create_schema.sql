-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS fractional_excretion_of_sodium_and_urea_calculator;

COMMENT ON SCHEMA fractional_excretion_of_sodium_and_urea_calculator IS
    'Namespace for the Fractional Excretion of Sodium (FENa) & Urea (FEUrea) Calculator form''s tables, functions and domains.';
