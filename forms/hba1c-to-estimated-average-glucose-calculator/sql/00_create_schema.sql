-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS hba1c_to_estimated_average_glucose_calculator;

COMMENT ON SCHEMA hba1c_to_estimated_average_glucose_calculator IS
    'Namespace for the HbA1c (IFCC ↔ DCCT) & Estimated Average Glucose (eAG) Calculator form''s tables, functions and domains.';
