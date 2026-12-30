-- Computed Home Blood Pressure Monitoring (HBPM) Average Calculator (NICE NG136) grading result.

CREATE TABLE home_blood_pressure_monitoring_average_calculator.hbpm_average_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    hbpm_average_id UUID NOT NULL UNIQUE REFERENCES home_blood_pressure_monitoring_average_calculator.hbpm_average(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(40) NOT NULL DEFAULT '' CHECK (risk_band IN ('normotensive-hbpm', 'stage-1-hypertension', 'stage-2-hypertension', 'severe-hypertension-same-day-review', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_hbpm_average_grade_updated_at
    BEFORE UPDATE ON home_blood_pressure_monitoring_average_calculator.hbpm_average_grade
    FOR EACH ROW
    EXECUTE FUNCTION home_blood_pressure_monitoring_average_calculator.set_updated_at();

COMMENT ON TABLE home_blood_pressure_monitoring_average_calculator.hbpm_average_grade IS 'Computed Home Blood Pressure Monitoring (HBPM) Average Calculator (NICE NG136) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average_grade.hbpm_average_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average_grade.score IS 'NICE NG136 HBPM average systolic BP (mmHg).';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average_grade.risk_band IS 'NICE NG136 hypertension band.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average_grade.recommended_action IS 'Recommended hypertension action.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
