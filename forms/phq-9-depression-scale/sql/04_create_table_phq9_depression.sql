-- Main PHQ-9 Patient Health Questionnaire (Depression Severity) record.

CREATE TABLE phq_9_depression_scale.phq9_depression (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES phq_9_depression_scale.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES phq_9_depression_scale.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'talking-therapies', 'psychiatry', 'self-assessment', '')),
    q1_anhedonia VARCHAR(5) NOT NULL DEFAULT '' CHECK (q1_anhedonia IN ('0', '1', '2', '3', '')),
    q2_depressed_mood VARCHAR(5) NOT NULL DEFAULT '' CHECK (q2_depressed_mood IN ('0', '1', '2', '3', '')),
    q3_sleep VARCHAR(5) NOT NULL DEFAULT '' CHECK (q3_sleep IN ('0', '1', '2', '3', '')),
    q4_fatigue VARCHAR(5) NOT NULL DEFAULT '' CHECK (q4_fatigue IN ('0', '1', '2', '3', '')),
    q5_appetite VARCHAR(5) NOT NULL DEFAULT '' CHECK (q5_appetite IN ('0', '1', '2', '3', '')),
    q6_guilt VARCHAR(5) NOT NULL DEFAULT '' CHECK (q6_guilt IN ('0', '1', '2', '3', '')),
    q7_concentration VARCHAR(5) NOT NULL DEFAULT '' CHECK (q7_concentration IN ('0', '1', '2', '3', '')),
    q8_psychomotor VARCHAR(5) NOT NULL DEFAULT '' CHECK (q8_psychomotor IN ('0', '1', '2', '3', '')),
    q9_self_harm VARCHAR(5) NOT NULL DEFAULT '' CHECK (q9_self_harm IN ('0', '1', '2', '3', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_phq9_depression_patient_id ON phq_9_depression_scale.phq9_depression (patient_id);
CREATE INDEX idx_phq9_depression_clinician_id ON phq_9_depression_scale.phq9_depression (clinician_id);

CREATE TRIGGER trg_phq9_depression_updated_at
    BEFORE UPDATE ON phq_9_depression_scale.phq9_depression
    FOR EACH ROW
    EXECUTE FUNCTION phq_9_depression_scale.set_updated_at();

COMMENT ON TABLE phq_9_depression_scale.phq9_depression IS 'Standalone PHQ-9 depression severity questionnaire record.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.q1_anhedonia IS '1. Little interest or pleasure in doing things';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.q2_depressed_mood IS '2. Feeling down, depressed, or hopeless';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.q3_sleep IS '3. Trouble falling or staying asleep, or sleeping too much';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.q4_fatigue IS '4. Feeling tired or having little energy';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.q5_appetite IS '5. Poor appetite or overeating';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.q6_guilt IS '6. Feeling bad about yourself — or that you are a failure';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.q7_concentration IS '7. Trouble concentrating on things (reading, watching TV)';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.q8_psychomotor IS '8. Moving/speaking slowly, or being fidgety/restless';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.q9_self_harm IS '9. Thoughts that you would be better off dead or of hurting yourself';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression.clinical_notes IS 'Clinical notes.';
