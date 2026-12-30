-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS united_kingdom_blue_badge_mobility_assessment;

COMMENT ON SCHEMA united_kingdom_blue_badge_mobility_assessment IS
    'Namespace for the UK Blue Badge Mobility & Hidden-Disability Assessment form''s tables, functions and domains.';
