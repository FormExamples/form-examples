-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS clinical_dehydration_scale_for_children;

COMMENT ON SCHEMA clinical_dehydration_scale_for_children IS
    'Namespace for the Clinical Dehydration Scale (CDS) for Children form''s tables, functions and domains.';
