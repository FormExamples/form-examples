-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS mascc_febrile_neutropenia_risk_index;

COMMENT ON SCHEMA mascc_febrile_neutropenia_risk_index IS
    'Namespace for the MASCC Risk Index for Febrile Neutropenia form''s tables, functions and domains.';
