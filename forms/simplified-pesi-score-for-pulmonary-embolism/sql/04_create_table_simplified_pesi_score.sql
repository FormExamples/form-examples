-- Main Simplified PESI (sPESI) Score for Pulmonary Embolism record.

CREATE TABLE simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES simplified_pesi_score_for_pulmonary_embolism.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES simplified_pesi_score_for_pulmonary_embolism.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency-department', 'acute-medical-unit', 'ambulatory', 'respiratory-ward', '')),
    age_over_80 VARCHAR(5) NOT NULL DEFAULT '' CHECK (age_over_80 IN ('yes', 'no', '')),
    history_of_cancer VARCHAR(5) NOT NULL DEFAULT '' CHECK (history_of_cancer IN ('yes', 'no', '')),
    chronic_cardiopulmonary_disease VARCHAR(5) NOT NULL DEFAULT '' CHECK (chronic_cardiopulmonary_disease IN ('yes', 'no', '')),
    heart_rate_110_or_more VARCHAR(5) NOT NULL DEFAULT '' CHECK (heart_rate_110_or_more IN ('yes', 'no', '')),
    systolic_bp_under_100 VARCHAR(5) NOT NULL DEFAULT '' CHECK (systolic_bp_under_100 IN ('yes', 'no', '')),
    spo2_under_90 VARCHAR(5) NOT NULL DEFAULT '' CHECK (spo2_under_90 IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_simplified_pesi_score_patient_id ON simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score (patient_id);
CREATE INDEX idx_simplified_pesi_score_clinician_id ON simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score (clinician_id);

CREATE TRIGGER trg_simplified_pesi_score_updated_at
    BEFORE UPDATE ON simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score
    FOR EACH ROW
    EXECUTE FUNCTION simplified_pesi_score_for_pulmonary_embolism.set_updated_at();

COMMENT ON TABLE simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score IS 'Simplified PESI (sPESI) prognostic score record for confirmed acute PE.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.age_over_80 IS 'Age > 80 years.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.history_of_cancer IS 'History of cancer.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.chronic_cardiopulmonary_disease IS 'Chronic cardiopulmonary disease.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.heart_rate_110_or_more IS 'Heart rate >= 110 bpm.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.systolic_bp_under_100 IS 'Systolic BP < 100 mmHg.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.spo2_under_90 IS 'SpO2 < 90%.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score.clinical_notes IS 'Clinical notes.';
