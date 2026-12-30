-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS heart_score_for_major_cardiac_events;

COMMENT ON SCHEMA heart_score_for_major_cardiac_events IS
    'Namespace for the HEART Score for Major Cardiac Events form''s tables, functions and domains.';
