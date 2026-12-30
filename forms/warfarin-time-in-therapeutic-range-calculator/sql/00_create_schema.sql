-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS warfarin_time_in_therapeutic_range_calculator;

COMMENT ON SCHEMA warfarin_time_in_therapeutic_range_calculator IS
    'Namespace for the Warfarin Time in Therapeutic Range (TTR %) & INR Safety Calculator form''s tables, functions and domains.';
