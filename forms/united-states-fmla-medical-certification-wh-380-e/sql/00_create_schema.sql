-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS united_states_fmla_medical_certification_wh_380_e;

COMMENT ON SCHEMA united_states_fmla_medical_certification_wh_380_e IS
    'Namespace for the United States FMLA Medical Certification (Form WH-380-E) form''s tables, functions and domains.';
