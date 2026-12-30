-- Main Geriatric Depression Scale — Short Form (GDS-15) record.

CREATE TABLE geriatric_depression_scale_15.gds15_depression (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES geriatric_depression_scale_15.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES geriatric_depression_scale_15.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('geriatrics', 'memory-clinic', 'primary-care', 'care-home', '')),
    q1_satisfied VARCHAR(5) NOT NULL DEFAULT '' CHECK (q1_satisfied IN ('yes', 'no', '')),
    q2_dropped_activities VARCHAR(5) NOT NULL DEFAULT '' CHECK (q2_dropped_activities IN ('yes', 'no', '')),
    q3_life_empty VARCHAR(5) NOT NULL DEFAULT '' CHECK (q3_life_empty IN ('yes', 'no', '')),
    q4_often_bored VARCHAR(5) NOT NULL DEFAULT '' CHECK (q4_often_bored IN ('yes', 'no', '')),
    q5_good_spirits VARCHAR(5) NOT NULL DEFAULT '' CHECK (q5_good_spirits IN ('yes', 'no', '')),
    q6_afraid_bad VARCHAR(5) NOT NULL DEFAULT '' CHECK (q6_afraid_bad IN ('yes', 'no', '')),
    q7_feel_happy VARCHAR(5) NOT NULL DEFAULT '' CHECK (q7_feel_happy IN ('yes', 'no', '')),
    q8_feel_helpless VARCHAR(5) NOT NULL DEFAULT '' CHECK (q8_feel_helpless IN ('yes', 'no', '')),
    q9_stay_home VARCHAR(5) NOT NULL DEFAULT '' CHECK (q9_stay_home IN ('yes', 'no', '')),
    q10_memory_problems VARCHAR(5) NOT NULL DEFAULT '' CHECK (q10_memory_problems IN ('yes', 'no', '')),
    q11_wonderful_alive VARCHAR(5) NOT NULL DEFAULT '' CHECK (q11_wonderful_alive IN ('yes', 'no', '')),
    q12_feel_worthless VARCHAR(5) NOT NULL DEFAULT '' CHECK (q12_feel_worthless IN ('yes', 'no', '')),
    q13_full_of_energy VARCHAR(5) NOT NULL DEFAULT '' CHECK (q13_full_of_energy IN ('yes', 'no', '')),
    q14_hopeless VARCHAR(5) NOT NULL DEFAULT '' CHECK (q14_hopeless IN ('yes', 'no', '')),
    q15_others_better_off VARCHAR(5) NOT NULL DEFAULT '' CHECK (q15_others_better_off IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_gds15_depression_patient_id ON geriatric_depression_scale_15.gds15_depression (patient_id);
CREATE INDEX idx_gds15_depression_clinician_id ON geriatric_depression_scale_15.gds15_depression (clinician_id);

CREATE TRIGGER trg_gds15_depression_updated_at
    BEFORE UPDATE ON geriatric_depression_scale_15.gds15_depression
    FOR EACH ROW
    EXECUTE FUNCTION geriatric_depression_scale_15.set_updated_at();

COMMENT ON TABLE geriatric_depression_scale_15.gds15_depression IS 'Geriatric Depression Scale 15-item (GDS-15) screening record.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q1_satisfied IS '1. Are you basically satisfied with your life?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q2_dropped_activities IS '2. Have you dropped many of your activities and interests?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q3_life_empty IS '3. Do you feel that your life is empty?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q4_often_bored IS '4. Do you often get bored?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q5_good_spirits IS '5. Are you in good spirits most of the time?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q6_afraid_bad IS '6. Are you afraid that something bad is going to happen to you?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q7_feel_happy IS '7. Do you feel happy most of the time?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q8_feel_helpless IS '8. Do you often feel helpless?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q9_stay_home IS '9. Do you prefer to stay at home rather than going out and doing new things?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q10_memory_problems IS '10. Do you feel you have more problems with memory than most?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q11_wonderful_alive IS '11. Do you think it is wonderful to be alive now?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q12_feel_worthless IS '12. Do you feel pretty worthless the way you are now?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q13_full_of_energy IS '13. Do you feel full of energy?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q14_hopeless IS '14. Do you feel that your situation is hopeless?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.q15_others_better_off IS '15. Do you think that most people are better off than you are?';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression.clinical_notes IS 'Clinical notes.';
