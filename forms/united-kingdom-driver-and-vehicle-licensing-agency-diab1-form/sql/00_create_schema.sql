-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS united_kingdom_driver_and_vehicle_licensing_agency_diab1_form;

COMMENT ON SCHEMA united_kingdom_driver_and_vehicle_licensing_agency_diab1_form IS
    'Namespace for the UK DVLA DIAB1 Form — Diabetes Medical Fitness to Drive form''s tables, functions and domains.';
