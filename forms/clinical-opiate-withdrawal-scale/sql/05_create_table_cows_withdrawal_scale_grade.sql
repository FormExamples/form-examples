-- Computed Clinical Opiate Withdrawal Scale (COWS) grading result.

CREATE TABLE clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    cows_withdrawal_scale_id UUID NOT NULL UNIQUE REFERENCES clinical_opiate_withdrawal_scale.cows_withdrawal_scale(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('no-active-withdrawal', 'mild-withdrawal', 'moderate-withdrawal', 'moderately-severe', 'severe-withdrawal', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_cows_withdrawal_scale_grade_updated_at
    BEFORE UPDATE ON clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade
    FOR EACH ROW
    EXECUTE FUNCTION clinical_opiate_withdrawal_scale.set_updated_at();

COMMENT ON TABLE clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade IS 'Computed Clinical Opiate Withdrawal Scale (COWS) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade.cows_withdrawal_scale_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade.score IS 'Total COWS score (0-48).';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade.risk_band IS 'Opioid withdrawal severity band.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade.recommended_action IS 'Recommended management / induction guidance.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
