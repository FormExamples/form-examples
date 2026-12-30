-- Main BASDAI — Bath Ankylosing Spondylitis Disease Activity Index record.

CREATE TABLE basdai_ankylosing_spondylitis_index.basdai_spa_index (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES basdai_ankylosing_spondylitis_index.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES basdai_ankylosing_spondylitis_index.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('rheumatology', 'physiotherapy', 'self-assessment', '')),
    q1_fatigue NUMERIC(4,1) CHECK (q1_fatigue IS NULL OR q1_fatigue BETWEEN 0 AND 10),
    q2_spinal_pain NUMERIC(4,1) CHECK (q2_spinal_pain IS NULL OR q2_spinal_pain BETWEEN 0 AND 10),
    q3_peripheral_pain NUMERIC(4,1) CHECK (q3_peripheral_pain IS NULL OR q3_peripheral_pain BETWEEN 0 AND 10),
    q4_enthesitis NUMERIC(4,1) CHECK (q4_enthesitis IS NULL OR q4_enthesitis BETWEEN 0 AND 10),
    q5_stiffness_severity NUMERIC(4,1) CHECK (q5_stiffness_severity IS NULL OR q5_stiffness_severity BETWEEN 0 AND 10),
    q6_stiffness_duration NUMERIC(4,1) CHECK (q6_stiffness_duration IS NULL OR q6_stiffness_duration BETWEEN 0 AND 10),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_basdai_spa_index_patient_id ON basdai_ankylosing_spondylitis_index.basdai_spa_index (patient_id);
CREATE INDEX idx_basdai_spa_index_clinician_id ON basdai_ankylosing_spondylitis_index.basdai_spa_index (clinician_id);

CREATE TRIGGER trg_basdai_spa_index_updated_at
    BEFORE UPDATE ON basdai_ankylosing_spondylitis_index.basdai_spa_index
    FOR EACH ROW
    EXECUTE FUNCTION basdai_ankylosing_spondylitis_index.set_updated_at();

COMMENT ON TABLE basdai_ankylosing_spondylitis_index.basdai_spa_index IS 'BASDAI axial spondyloarthritis activity index record.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.q1_fatigue IS 'BASDAI Q1 fatigue (0-10).';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.q2_spinal_pain IS 'BASDAI Q2 spinal pain (0-10).';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.q3_peripheral_pain IS 'BASDAI Q3 peripheral joint pain (0-10).';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.q4_enthesitis IS 'BASDAI Q4 enthesitis tenderness (0-10).';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.q5_stiffness_severity IS 'BASDAI Q5 morning stiffness severity (0-10).';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.q6_stiffness_duration IS 'BASDAI Q6 morning stiffness duration (0-10).';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index.clinical_notes IS 'Axial SpA notes.';
