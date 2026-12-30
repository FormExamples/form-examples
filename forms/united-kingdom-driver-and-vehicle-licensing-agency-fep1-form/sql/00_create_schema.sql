-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS united_kingdom_driver_and_vehicle_licensing_agency_fep1_form;

COMMENT ON SCHEMA united_kingdom_driver_and_vehicle_licensing_agency_fep1_form IS
    'Namespace for the UK DVLA FEP1 Form — Epilepsy & Seizure Fitness to Drive form''s tables, functions and domains.';
