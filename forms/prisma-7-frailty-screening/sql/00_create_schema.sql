-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS prisma_7_frailty_screening;

COMMENT ON SCHEMA prisma_7_frailty_screening IS
    'Namespace for the PRISMA-7 Frailty Screening Tool form''s tables, functions and domains.';
