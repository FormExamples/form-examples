-- Main Alvarado Score for Acute Appendicitis (MANTRELS) record.

CREATE TABLE alvarado_score_for_appendicitis.alvarado_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES alvarado_score_for_appendicitis.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES alvarado_score_for_appendicitis.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency-department', 'surgical-assessment-unit', 'urgent-treatment-centre', 'primary-care', '')),
    migration_of_pain VARCHAR(5) NOT NULL DEFAULT '' CHECK (migration_of_pain IN ('yes', 'no', '')),
    anorexia VARCHAR(5) NOT NULL DEFAULT '' CHECK (anorexia IN ('yes', 'no', '')),
    nausea_or_vomiting VARCHAR(5) NOT NULL DEFAULT '' CHECK (nausea_or_vomiting IN ('yes', 'no', '')),
    rlq_tenderness VARCHAR(5) NOT NULL DEFAULT '' CHECK (rlq_tenderness IN ('yes', 'no', '')),
    rebound_tenderness VARCHAR(5) NOT NULL DEFAULT '' CHECK (rebound_tenderness IN ('yes', 'no', '')),
    elevated_temperature VARCHAR(5) NOT NULL DEFAULT '' CHECK (elevated_temperature IN ('yes', 'no', '')),
    leukocytosis VARCHAR(5) NOT NULL DEFAULT '' CHECK (leukocytosis IN ('yes', 'no', '')),
    left_shift VARCHAR(5) NOT NULL DEFAULT '' CHECK (left_shift IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_alvarado_score_patient_id ON alvarado_score_for_appendicitis.alvarado_score (patient_id);
CREATE INDEX idx_alvarado_score_clinician_id ON alvarado_score_for_appendicitis.alvarado_score (clinician_id);

CREATE TRIGGER trg_alvarado_score_updated_at
    BEFORE UPDATE ON alvarado_score_for_appendicitis.alvarado_score
    FOR EACH ROW
    EXECUTE FUNCTION alvarado_score_for_appendicitis.set_updated_at();

COMMENT ON TABLE alvarado_score_for_appendicitis.alvarado_score IS 'Alvarado (MANTRELS) Score for suspected acute appendicitis.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.migration_of_pain IS 'Migration of pain to RIF.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.anorexia IS 'Anorexia.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.nausea_or_vomiting IS 'Nausea or vomiting.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.rlq_tenderness IS 'RLQ tenderness.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.rebound_tenderness IS 'Rebound tenderness.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.elevated_temperature IS 'Temperature >= 37.3 C.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.leukocytosis IS 'WBC > 10.0.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.left_shift IS 'Neutrophils > 75%.';
COMMENT ON COLUMN alvarado_score_for_appendicitis.alvarado_score.clinical_notes IS 'Clinical notes.';
