-- Computed WHO Adult ADHD Self-Report Scale (ASRS v1.1) grading result.

CREATE TABLE asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    who_asrs_adhd_id UUID NOT NULL UNIQUE REFERENCES asrs_v1_1_adult_adhd_screener.who_asrs_adhd(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('unlikely-adult-adhd', 'borderline-adhd-screen', 'highly-consistent-with-adhd', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_who_asrs_adhd_grade_updated_at
    BEFORE UPDATE ON asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade
    FOR EACH ROW
    EXECUTE FUNCTION asrs_v1_1_adult_adhd_screener.set_updated_at();

COMMENT ON TABLE asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade IS 'Computed WHO Adult ADHD Self-Report Scale (ASRS v1.1) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade.who_asrs_adhd_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade.score IS 'WHO ASRS Part A positive shaded-box count (0-6).';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade.risk_band IS 'ASRS v1.1 screening outcome band.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade.recommended_action IS 'Recommended adult ADHD assessment action.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
