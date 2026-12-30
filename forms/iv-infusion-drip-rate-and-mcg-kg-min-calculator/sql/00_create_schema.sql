-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS iv_infusion_drip_rate_and_mcg_kg_min_calculator;

COMMENT ON SCHEMA iv_infusion_drip_rate_and_mcg_kg_min_calculator IS
    'Namespace for the IV Infusion Pump Rate (mL/hr) & mcg/kg/min Calculator form''s tables, functions and domains.';
