-- Main ABCD2 Score for TIA Stroke Risk record.

CREATE TABLE abcd2_score_for_tia_stroke_risk.abcd2_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES abcd2_score_for_tia_stroke_risk.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES abcd2_score_for_tia_stroke_risk.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency-department', 'tia-clinic', 'primary-care', 'acute-medical-unit', '')),
    age_60_or_older VARCHAR(5) NOT NULL DEFAULT '' CHECK (age_60_or_older IN ('yes', 'no', '')),
    bp_elevated VARCHAR(5) NOT NULL DEFAULT '' CHECK (bp_elevated IN ('yes', 'no', '')),
    clinical_features VARCHAR(30) NOT NULL DEFAULT '' CHECK (clinical_features IN ('other-symptoms', 'speech-without-weakness', 'unilateral-weakness', '')),
    symptom_duration VARCHAR(20) NOT NULL DEFAULT '' CHECK (symptom_duration IN ('under-10-min', '10-to-59-min', '60-min-or-more', '')),
    diabetes_present VARCHAR(5) NOT NULL DEFAULT '' CHECK (diabetes_present IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_abcd2_score_patient_id ON abcd2_score_for_tia_stroke_risk.abcd2_score (patient_id);
CREATE INDEX idx_abcd2_score_clinician_id ON abcd2_score_for_tia_stroke_risk.abcd2_score (clinician_id);

CREATE TRIGGER trg_abcd2_score_updated_at
    BEFORE UPDATE ON abcd2_score_for_tia_stroke_risk.abcd2_score
    FOR EACH ROW
    EXECUTE FUNCTION abcd2_score_for_tia_stroke_risk.set_updated_at();

COMMENT ON TABLE abcd2_score_for_tia_stroke_risk.abcd2_score IS 'ABCD2 Score for TIA stroke risk record.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.age_60_or_older IS 'Age >= 60 years.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.bp_elevated IS 'BP >= 140/90 mmHg.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.clinical_features IS 'TIA clinical features.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.symptom_duration IS 'TIA symptom duration.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.diabetes_present IS 'Diabetes mellitus.';
COMMENT ON COLUMN abcd2_score_for_tia_stroke_risk.abcd2_score.clinical_notes IS 'Clinical notes.';
