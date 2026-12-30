-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS united_states_vaers_vaccine_adverse_event_report;

COMMENT ON SCHEMA united_states_vaers_vaccine_adverse_event_report IS
    'Namespace for the US CDC/FDA VAERS Vaccine Adverse Event Report form''s tables, functions and domains.';
