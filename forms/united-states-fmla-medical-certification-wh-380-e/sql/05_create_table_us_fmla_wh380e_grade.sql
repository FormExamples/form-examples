-- Computed United States FMLA Medical Certification (Form WH-380-E) grading result.

CREATE TABLE united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    us_fmla_wh380e_id UUID NOT NULL UNIQUE REFERENCES united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('certified-serious-condition', 'not-qualifying-condition', 'incomplete-unsigned', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_us_fmla_wh380e_grade_updated_at
    BEFORE UPDATE ON united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade
    FOR EACH ROW
    EXECUTE FUNCTION united_states_fmla_medical_certification_wh_380_e.set_updated_at();

COMMENT ON TABLE united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade IS 'Computed United States FMLA Medical Certification (Form WH-380-E) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade.us_fmla_wh380e_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade.score IS 'Count of qualifying serious health condition categories (0-5).';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade.risk_band IS 'FMLA certification outcome.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade.recommended_action IS 'Recommended certification next step.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
