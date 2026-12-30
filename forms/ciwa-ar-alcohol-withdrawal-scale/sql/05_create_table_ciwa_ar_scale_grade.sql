-- Computed CIWA-Ar Alcohol Withdrawal Scale grading result.

CREATE TABLE ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    ciwa_ar_scale_id UUID NOT NULL UNIQUE REFERENCES ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('absent-or-mild', 'moderate-withdrawal', 'severe-withdrawal', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_ciwa_ar_scale_grade_updated_at
    BEFORE UPDATE ON ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade
    FOR EACH ROW
    EXECUTE FUNCTION ciwa_ar_alcohol_withdrawal_scale.set_updated_at();

COMMENT ON TABLE ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade IS 'Computed CIWA-Ar Alcohol Withdrawal Scale grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade.ciwa_ar_scale_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade.score IS 'Total CIWA-Ar score (0-67).';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade.risk_band IS 'Alcohol withdrawal severity band.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade.recommended_action IS 'Symptom-triggered treatment action.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
