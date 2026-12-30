-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS blood_transfusion_administration_record;

COMMENT ON SCHEMA blood_transfusion_administration_record IS
    'Namespace for the Blood Transfusion Administration Record form''s tables, functions and domains.';
