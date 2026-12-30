-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS corticosteroid_equivalence_calculator;

COMMENT ON SCHEMA corticosteroid_equivalence_calculator IS
    'Namespace for the Systemic Corticosteroid Dose Equivalence & Adrenal Safety Calculator form''s tables, functions and domains.';
