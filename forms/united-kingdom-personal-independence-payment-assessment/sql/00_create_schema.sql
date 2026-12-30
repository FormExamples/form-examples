-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS united_kingdom_personal_independence_payment_assessment;

COMMENT ON SCHEMA united_kingdom_personal_independence_payment_assessment IS
    'Namespace for the United Kingdom Personal Independence Payment (PIP2) Assessment form''s tables, functions and domains.';
