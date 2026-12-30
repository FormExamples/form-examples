-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS neonate_weight_loss_percentage_calculator;

COMMENT ON SCHEMA neonate_weight_loss_percentage_calculator IS
    'Namespace for the Newborn Postnatal Weight-Loss Percentage Calculator form''s tables, functions and domains.';
