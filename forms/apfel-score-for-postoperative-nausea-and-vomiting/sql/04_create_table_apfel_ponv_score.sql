-- Main Apfel Score for Postoperative Nausea and Vomiting (PONV) record.

CREATE TABLE apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES apfel_score_for_postoperative_nausea_and_vomiting.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES apfel_score_for_postoperative_nausea_and_vomiting.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('pre-op-clinic', 'anaesthetic-room', 'day-surgery', 'pacu', '')),
    female_sex VARCHAR(5) NOT NULL DEFAULT '' CHECK (female_sex IN ('yes', 'no', '')),
    non_smoker VARCHAR(5) NOT NULL DEFAULT '' CHECK (non_smoker IN ('yes', 'no', '')),
    history_ponv_or_motion_sickness VARCHAR(5) NOT NULL DEFAULT '' CHECK (history_ponv_or_motion_sickness IN ('yes', 'no', '')),
    postop_opioids_expected VARCHAR(5) NOT NULL DEFAULT '' CHECK (postop_opioids_expected IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_apfel_ponv_score_patient_id ON apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score (patient_id);
CREATE INDEX idx_apfel_ponv_score_clinician_id ON apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score (clinician_id);

CREATE TRIGGER trg_apfel_ponv_score_updated_at
    BEFORE UPDATE ON apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score
    FOR EACH ROW
    EXECUTE FUNCTION apfel_score_for_postoperative_nausea_and_vomiting.set_updated_at();

COMMENT ON TABLE apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score IS 'Simplified Apfel Score (0-4) for PONV risk record.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.female_sex IS 'Female sex.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.non_smoker IS 'Non-smoker.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.history_ponv_or_motion_sickness IS 'History of PONV or motion sickness.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.postop_opioids_expected IS 'Postoperative opioids anticipated.';
COMMENT ON COLUMN apfel_score_for_postoperative_nausea_and_vomiting.apfel_ponv_score.clinical_notes IS 'Clinical notes.';
