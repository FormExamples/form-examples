-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS lrinec_score_for_necrotizing_fasciitis;

COMMENT ON SCHEMA lrinec_score_for_necrotizing_fasciitis IS
    'Namespace for the LRINEC Score for Necrotizing Fasciitis form''s tables, functions and domains.';
