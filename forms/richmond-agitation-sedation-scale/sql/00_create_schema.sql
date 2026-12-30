-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS richmond_agitation_sedation_scale;

COMMENT ON SCHEMA richmond_agitation_sedation_scale IS
    'Namespace for the Richmond Agitation-Sedation Scale (RASS) form''s tables, functions and domains.';
