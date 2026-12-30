-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS bishop_score_for_cervical_ripening;

COMMENT ON SCHEMA bishop_score_for_cervical_ripening IS
    'Namespace for the Bishop Score for Cervical Ripening form''s tables, functions and domains.';
