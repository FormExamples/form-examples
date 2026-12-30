CREATE TABLE hearing_aid_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES hearing_aid_assessment.assessment(id) ON DELETE CASCADE,
    handicap_level VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (handicap_level IN ('no-handicap', 'mild-moderate', 'significant', '')),
    hhies_total_score INTEGER
        CHECK (hhies_total_score >= 0 AND hhies_total_score <= 40),
    hearing_aid_candidacy VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (hearing_aid_candidacy IN ('recommended', 'consider', 'not-indicated', '')),
    left_ear_recommendation VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (left_ear_recommendation IN ('hearing-aid', 'medical-referral', 'monitoring', 'no-action', '')),
    right_ear_recommendation VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (right_ear_recommendation IN ('hearing-aid', 'medical-referral', 'monitoring', 'no-action', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON hearing_aid_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION hearing_aid_assessment.set_updated_at();

COMMENT ON TABLE hearing_aid_assessment.grade IS
    'Computed HHIE-S grading result. 0-8 = No handicap, 10-24 = Mild-moderate, 26-40 = Significant. One-to-one child of assessment.';
COMMENT ON COLUMN hearing_aid_assessment.grade.handicap_level IS
    'Hearing handicap classification: no-handicap, mild-moderate, or significant. Empty while an answer it needs is missing.';
COMMENT ON COLUMN hearing_aid_assessment.grade.hhies_total_score IS
    'Total HHIE-S score (0-40). Null while an answer it needs is missing.';
COMMENT ON COLUMN hearing_aid_assessment.grade.hearing_aid_candidacy IS
    'Overall hearing aid candidacy: recommended, consider, not-indicated, or empty string.';
COMMENT ON COLUMN hearing_aid_assessment.grade.left_ear_recommendation IS
    'Left ear recommendation: hearing-aid, medical-referral, monitoring, no-action, or empty string.';
COMMENT ON COLUMN hearing_aid_assessment.grade.right_ear_recommendation IS
    'Right ear recommendation: hearing-aid, medical-referral, monitoring, no-action, or empty string.';
COMMENT ON COLUMN hearing_aid_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN hearing_aid_assessment.grade.assessment_id IS
    'Foreign key to the assessment table.';
COMMENT ON COLUMN hearing_aid_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN hearing_aid_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN hearing_aid_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN hearing_aid_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN hearing_aid_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN hearing_aid_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
