-- Computed DAS28-ESR Rheumatoid Arthritis Disease Activity Score grading result.

CREATE TABLE das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    das28_ra_score_id UUID NOT NULL UNIQUE REFERENCES das28_rheumatoid_arthritis_activity_score.das28_ra_score(id) ON DELETE CASCADE,

    score NUMERIC(5,2),
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('remission', 'low-disease-activity', 'moderate-disease-activity', 'high-disease-activity', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_das28_ra_score_grade_updated_at
    BEFORE UPDATE ON das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade
    FOR EACH ROW
    EXECUTE FUNCTION das28_rheumatoid_arthritis_activity_score.set_updated_at();

COMMENT ON TABLE das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade IS 'Computed DAS28-ESR Rheumatoid Arthritis Disease Activity Score grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade.das28_ra_score_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade.score IS 'Computed DAS28-ESR score.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade.risk_band IS 'RA disease activity band.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade.recommended_action IS 'Recommended treat-to-target plan.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
