-- Main International Prostate Symptom Score (IPSS) record.

CREATE TABLE international_prostate_symptom_score.ipss_luts_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES international_prostate_symptom_score.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES international_prostate_symptom_score.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('urology', 'primary-care', 'self-assessment', '')),
    q1_incomplete_emptying VARCHAR(5) NOT NULL DEFAULT '' CHECK (q1_incomplete_emptying IN ('0', '1', '2', '3', '4', '5', '')),
    q2_frequency VARCHAR(5) NOT NULL DEFAULT '' CHECK (q2_frequency IN ('0', '1', '2', '3', '4', '5', '')),
    q3_intermittency VARCHAR(5) NOT NULL DEFAULT '' CHECK (q3_intermittency IN ('0', '1', '2', '3', '4', '5', '')),
    q4_urgency VARCHAR(5) NOT NULL DEFAULT '' CHECK (q4_urgency IN ('0', '1', '2', '3', '4', '5', '')),
    q5_weak_stream VARCHAR(5) NOT NULL DEFAULT '' CHECK (q5_weak_stream IN ('0', '1', '2', '3', '4', '5', '')),
    q6_straining VARCHAR(5) NOT NULL DEFAULT '' CHECK (q6_straining IN ('0', '1', '2', '3', '4', '5', '')),
    q7_nocturia VARCHAR(5) NOT NULL DEFAULT '' CHECK (q7_nocturia IN ('0', '1', '2', '3', '4', '5', '')),
    q8_quality_of_life VARCHAR(5) NOT NULL DEFAULT '' CHECK (q8_quality_of_life IN ('0', '1', '2', '3', '4', '5', '6', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_ipss_luts_score_patient_id ON international_prostate_symptom_score.ipss_luts_score (patient_id);
CREATE INDEX idx_ipss_luts_score_clinician_id ON international_prostate_symptom_score.ipss_luts_score (clinician_id);

CREATE TRIGGER trg_ipss_luts_score_updated_at
    BEFORE UPDATE ON international_prostate_symptom_score.ipss_luts_score
    FOR EACH ROW
    EXECUTE FUNCTION international_prostate_symptom_score.set_updated_at();

COMMENT ON TABLE international_prostate_symptom_score.ipss_luts_score IS 'International Prostate Symptom Score (IPSS) record.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.q1_incomplete_emptying IS '1. Incomplete emptying sensation';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.q2_frequency IS '2. Frequency (urinating again within 2 hours)';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.q3_intermittency IS '3. Intermittency (stopping and starting)';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.q4_urgency IS '4. Urgency (difficulty postponing urination)';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.q5_weak_stream IS '5. Weak urinary stream';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.q6_straining IS '6. Straining to begin urination';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.q7_nocturia IS '7. Nocturia (times up per night to urinate)';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.q8_quality_of_life IS 'IPSS Quality of Life score (0-6).';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score.clinical_notes IS 'Urology notes.';
