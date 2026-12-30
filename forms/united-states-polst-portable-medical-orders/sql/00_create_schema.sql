-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS united_states_polst_portable_medical_orders;

COMMENT ON SCHEMA united_states_polst_portable_medical_orders IS
    'Namespace for the United States POLST — Portable Medical Orders form''s tables, functions and domains.';
