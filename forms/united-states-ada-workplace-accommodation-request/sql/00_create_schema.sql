-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS united_states_ada_workplace_accommodation_request;

COMMENT ON SCHEMA united_states_ada_workplace_accommodation_request IS
    'Namespace for the United States ADA Workplace Accommodation Request form''s tables, functions and domains.';
