-- Computed US FMLA Medical Certification — Family Member (Form WH-380-F) grading result.

CREATE TABLE united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    us_fmla_wh380f_id UUID NOT NULL UNIQUE REFERENCES united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('certified-family-fmla-leave', 'clarification-or-partial-criteria', 'does-not-meet-fmla-criteria', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_us_fmla_wh380f_grade_updated_at
    BEFORE UPDATE ON united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade
    FOR EACH ROW
    EXECUTE FUNCTION united_states_fmla_family_care_certification_wh_380_f.set_updated_at();

COMMENT ON TABLE united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade IS 'Computed US FMLA Medical Certification — Family Member (Form WH-380-F) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade.us_fmla_wh380f_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade.score IS 'WH-380-F eligibility criteria score (0-6).';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade.risk_band IS 'WH-380-F certification outcome.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade.recommended_action IS 'Recommended WH-380-F action.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
