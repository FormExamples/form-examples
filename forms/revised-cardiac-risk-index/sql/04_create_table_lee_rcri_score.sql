-- Main Revised Cardiac Risk Index (Lee RCRI) record.

CREATE TABLE revised_cardiac_risk_index.lee_rcri_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES revised_cardiac_risk_index.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES revised_cardiac_risk_index.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('pre-op-clinic', 'anaesthetics', 'surgical-ward', 'cardiology', '')),
    high_risk_surgery VARCHAR(5) NOT NULL DEFAULT '' CHECK (high_risk_surgery IN ('yes', 'no', '')),
    ischaemic_heart_disease VARCHAR(5) NOT NULL DEFAULT '' CHECK (ischaemic_heart_disease IN ('yes', 'no', '')),
    heart_failure VARCHAR(5) NOT NULL DEFAULT '' CHECK (heart_failure IN ('yes', 'no', '')),
    cerebrovascular_disease VARCHAR(5) NOT NULL DEFAULT '' CHECK (cerebrovascular_disease IN ('yes', 'no', '')),
    insulin_therapy VARCHAR(5) NOT NULL DEFAULT '' CHECK (insulin_therapy IN ('yes', 'no', '')),
    creatinine_over_2 VARCHAR(5) NOT NULL DEFAULT '' CHECK (creatinine_over_2 IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_lee_rcri_score_patient_id ON revised_cardiac_risk_index.lee_rcri_score (patient_id);
CREATE INDEX idx_lee_rcri_score_clinician_id ON revised_cardiac_risk_index.lee_rcri_score (clinician_id);

CREATE TRIGGER trg_lee_rcri_score_updated_at
    BEFORE UPDATE ON revised_cardiac_risk_index.lee_rcri_score
    FOR EACH ROW
    EXECUTE FUNCTION revised_cardiac_risk_index.set_updated_at();

COMMENT ON TABLE revised_cardiac_risk_index.lee_rcri_score IS 'Lee Revised Cardiac Risk Index (RCRI) preoperative assessment record.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.high_risk_surgery IS 'High-risk intraperitoneal/intrathoracic/suprainguinal vascular surgery.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.ischaemic_heart_disease IS 'History of ischaemic heart disease.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.heart_failure IS 'History of congestive heart failure.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.cerebrovascular_disease IS 'History of stroke or TIA.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.insulin_therapy IS 'Preoperative insulin treatment for diabetes.';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.creatinine_over_2 IS 'Preoperative creatinine over 2.0 mg/dL (177 umol/L).';
COMMENT ON COLUMN revised_cardiac_risk_index.lee_rcri_score.clinical_notes IS 'Clinical notes.';
