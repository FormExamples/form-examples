-- Computed Barthel Index for Activities of Daily Living grading result.

CREATE TABLE barthel_index_for_activities_of_daily_living.barthel_adl_index_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    barthel_adl_index_id UUID NOT NULL UNIQUE REFERENCES barthel_index_for_activities_of_daily_living.barthel_adl_index(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('slight-or-independent', 'moderate-dependency', 'severe-dependency', 'total-dependency', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_barthel_adl_index_grade_updated_at
    BEFORE UPDATE ON barthel_index_for_activities_of_daily_living.barthel_adl_index_grade
    FOR EACH ROW
    EXECUTE FUNCTION barthel_index_for_activities_of_daily_living.set_updated_at();

COMMENT ON TABLE barthel_index_for_activities_of_daily_living.barthel_adl_index_grade IS 'Computed Barthel Index for Activities of Daily Living grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index_grade.barthel_adl_index_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index_grade.score IS 'Total Barthel Index score (0-100).';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index_grade.risk_band IS 'Functional dependency band.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index_grade.recommended_action IS 'Recommended rehabilitation / discharge plan.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
