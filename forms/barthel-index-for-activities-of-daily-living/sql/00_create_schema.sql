-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS barthel_index_for_activities_of_daily_living;

COMMENT ON SCHEMA barthel_index_for_activities_of_daily_living IS
    'Namespace for the Barthel Index for Activities of Daily Living form''s tables, functions and domains.';
