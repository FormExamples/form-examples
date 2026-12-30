-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS das28_rheumatoid_arthritis_activity_score;

COMMENT ON SCHEMA das28_rheumatoid_arthritis_activity_score IS
    'Namespace for the DAS28-ESR Rheumatoid Arthritis Disease Activity Score form''s tables, functions and domains.';
