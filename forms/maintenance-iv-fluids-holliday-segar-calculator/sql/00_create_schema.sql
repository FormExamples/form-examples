-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS maintenance_iv_fluids_holliday_segar_calculator;

COMMENT ON SCHEMA maintenance_iv_fluids_holliday_segar_calculator IS
    'Namespace for the Maintenance IV Fluids Calculator (Holliday-Segar 4-2-1 Rule) form''s tables, functions and domains.';
