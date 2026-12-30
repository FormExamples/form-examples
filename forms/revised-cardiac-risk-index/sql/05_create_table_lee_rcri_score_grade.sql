-- Computed Revised Cardiac Risk Index (Lee RCRI) grading result.

CREATE TABLE revised_cardiac_risk_index.lee_rcri_score_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    lee_rcri_score_id UUID NOT NULL UNIQUE REFERENCES revised_cardiac_risk_index.lee_rcri_score(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('class-i-low-risk', 'class-ii-moderate-risk', 'class-iii-elevated-risk', 'class-iv-high-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_lee_rcri_score_grade_updated_at
    BEFORE UPDATE ON revised_cardiac_risk_index.lee_rcri_score_grade
    FOR EACH ROW
    EXECUTE FUNCTION revised_cardiac_risk_index.set_updated_at();

COMMENT ON TABLE revised_cardiac_risk_index.lee_rcri_score_grade IS 'Computed Revised Cardiac Risk Index (Lee RCRI) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score_grade.lee_rcri_score_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score_grade.score IS 'Lee RCRI score (0-6).';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score_grade.risk_band IS 'Perioperative cardiac risk class.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score_grade.recommended_action IS 'Recommended perioperative cardiac action.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
