-- Computed Geriatric Depression Scale — Short Form (GDS-15) grading result.

CREATE TABLE geriatric_depression_scale_15.gds15_depression_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    gds15_depression_id UUID NOT NULL UNIQUE REFERENCES geriatric_depression_scale_15.gds15_depression(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('normal-mood', 'mild-depression-likely', 'moderate-depression-likely', 'severe-depression-likely', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_gds15_depression_grade_updated_at
    BEFORE UPDATE ON geriatric_depression_scale_15.gds15_depression_grade
    FOR EACH ROW
    EXECUTE FUNCTION geriatric_depression_scale_15.set_updated_at();

COMMENT ON TABLE geriatric_depression_scale_15.gds15_depression_grade IS 'Computed Geriatric Depression Scale — Short Form (GDS-15) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade.gds15_depression_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade.score IS 'Total GDS-15 score (0-15).';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade.risk_band IS 'GDS-15 depression screening band.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade.recommended_action IS 'Recommended geriatric mood follow-up.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
