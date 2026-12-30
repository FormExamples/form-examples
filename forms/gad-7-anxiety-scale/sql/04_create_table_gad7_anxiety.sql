-- Main GAD-7 Generalized Anxiety Disorder Scale record.

CREATE TABLE gad_7_anxiety_scale.gad7_anxiety (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES gad_7_anxiety_scale.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES gad_7_anxiety_scale.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'talking-therapies', 'psychiatry', 'self-assessment', '')),
    q1_nervous VARCHAR(5) NOT NULL DEFAULT '' CHECK (q1_nervous IN ('0', '1', '2', '3', '')),
    q2_uncontrollable_worry VARCHAR(5) NOT NULL DEFAULT '' CHECK (q2_uncontrollable_worry IN ('0', '1', '2', '3', '')),
    q3_excessive_worry VARCHAR(5) NOT NULL DEFAULT '' CHECK (q3_excessive_worry IN ('0', '1', '2', '3', '')),
    q4_trouble_relaxing VARCHAR(5) NOT NULL DEFAULT '' CHECK (q4_trouble_relaxing IN ('0', '1', '2', '3', '')),
    q5_restless VARCHAR(5) NOT NULL DEFAULT '' CHECK (q5_restless IN ('0', '1', '2', '3', '')),
    q6_irritable VARCHAR(5) NOT NULL DEFAULT '' CHECK (q6_irritable IN ('0', '1', '2', '3', '')),
    q7_afraid VARCHAR(5) NOT NULL DEFAULT '' CHECK (q7_afraid IN ('0', '1', '2', '3', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_gad7_anxiety_patient_id ON gad_7_anxiety_scale.gad7_anxiety (patient_id);
CREATE INDEX idx_gad7_anxiety_clinician_id ON gad_7_anxiety_scale.gad7_anxiety (clinician_id);

CREATE TRIGGER trg_gad7_anxiety_updated_at
    BEFORE UPDATE ON gad_7_anxiety_scale.gad7_anxiety
    FOR EACH ROW
    EXECUTE FUNCTION gad_7_anxiety_scale.set_updated_at();

COMMENT ON TABLE gad_7_anxiety_scale.gad7_anxiety IS 'Standalone GAD-7 generalized anxiety disorder scale record.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.q1_nervous IS '1. Feeling nervous, anxious, or on edge';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.q2_uncontrollable_worry IS '2. Not being able to stop or control worrying';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.q3_excessive_worry IS '3. Worrying too much about different things';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.q4_trouble_relaxing IS '4. Trouble relaxing';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.q5_restless IS '5. Being so restless that it is hard to sit still';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.q6_irritable IS '6. Becoming easily annoyed or irritable';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.q7_afraid IS '7. Feeling afraid, as if something awful might happen';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety.clinical_notes IS 'Clinical notes.';
