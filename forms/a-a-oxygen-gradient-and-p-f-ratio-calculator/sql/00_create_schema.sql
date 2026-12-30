-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS a_a_oxygen_gradient_and_p_f_ratio_calculator;

COMMENT ON SCHEMA a_a_oxygen_gradient_and_p_f_ratio_calculator IS
    'Namespace for the A-a Oxygen Gradient & PaO₂/FiO₂ (P/F) Ratio Calculator form''s tables, functions and domains.';
