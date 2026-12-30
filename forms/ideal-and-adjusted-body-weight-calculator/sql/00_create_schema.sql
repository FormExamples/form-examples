-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS ideal_and_adjusted_body_weight_calculator;

COMMENT ON SCHEMA ideal_and_adjusted_body_weight_calculator IS
    'Namespace for the Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator form''s tables, functions and domains.';
