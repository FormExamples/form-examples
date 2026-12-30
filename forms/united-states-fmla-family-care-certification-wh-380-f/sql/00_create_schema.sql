-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS united_states_fmla_family_care_certification_wh_380_f;

COMMENT ON SCHEMA united_states_fmla_family_care_certification_wh_380_f IS
    'Namespace for the US FMLA Medical Certification — Family Member (Form WH-380-F) form''s tables, functions and domains.';
