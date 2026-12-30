-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS critical_care_pain_observation_tool;

COMMENT ON SCHEMA critical_care_pain_observation_tool IS
    'Namespace for the Critical-Care Pain Observation Tool (CPOT) form''s tables, functions and domains.';
