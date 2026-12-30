-- Computed Target Heart Rate & Karvonen Training Zone Calculator grading result.

CREATE TABLE target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    karvonen_hr_zone_id UUID NOT NULL UNIQUE REFERENCES target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('light-recovery-rehab-zone', 'moderate-aerobic-zone', 'vigorous-anaerobic-zone', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_karvonen_hr_zone_grade_updated_at
    BEFORE UPDATE ON target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade
    FOR EACH ROW
    EXECUTE FUNCTION target_heart_rate_and_karvonen_zone_calculator.set_updated_at();

COMMENT ON TABLE target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade IS 'Computed Target Heart Rate & Karvonen Training Zone Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade.karvonen_hr_zone_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade.score IS 'Karvonen target heart rate (bpm).';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade.risk_band IS 'Training intensity zone.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade.recommended_action IS 'Recommended training guidance.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
