-- Main WHO AUDIT — Alcohol Use Disorders Identification Test record.

CREATE TABLE audit_alcohol_use_disorders_identification_test.who_audit_screen (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES audit_alcohol_use_disorders_identification_test.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES audit_alcohol_use_disorders_identification_test.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'addiction-services', 'emergency', 'inpatient', '')),
    q1_frequency VARCHAR(5) NOT NULL DEFAULT '' CHECK (q1_frequency IN ('0', '1', '2', '3', '4', '')),
    q2_typical_units VARCHAR(5) NOT NULL DEFAULT '' CHECK (q2_typical_units IN ('0', '1', '2', '3', '4', '')),
    q3_binge_freq VARCHAR(5) NOT NULL DEFAULT '' CHECK (q3_binge_freq IN ('0', '1', '2', '3', '4', '')),
    q4_impaired_control VARCHAR(5) NOT NULL DEFAULT '' CHECK (q4_impaired_control IN ('0', '1', '2', '3', '4', '')),
    q5_failed_expectations VARCHAR(5) NOT NULL DEFAULT '' CHECK (q5_failed_expectations IN ('0', '1', '2', '3', '4', '')),
    q6_morning_drink VARCHAR(5) NOT NULL DEFAULT '' CHECK (q6_morning_drink IN ('0', '1', '2', '3', '4', '')),
    q7_guilt_remorse VARCHAR(5) NOT NULL DEFAULT '' CHECK (q7_guilt_remorse IN ('0', '1', '2', '3', '4', '')),
    q8_blackouts VARCHAR(5) NOT NULL DEFAULT '' CHECK (q8_blackouts IN ('0', '1', '2', '3', '4', '')),
    q9_alcohol_injury VARCHAR(5) NOT NULL DEFAULT '' CHECK (q9_alcohol_injury IN ('0', '2', '4', '')),
    q10_others_concerned VARCHAR(5) NOT NULL DEFAULT '' CHECK (q10_others_concerned IN ('0', '2', '4', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_who_audit_screen_patient_id ON audit_alcohol_use_disorders_identification_test.who_audit_screen (patient_id);
CREATE INDEX idx_who_audit_screen_clinician_id ON audit_alcohol_use_disorders_identification_test.who_audit_screen (clinician_id);

CREATE TRIGGER trg_who_audit_screen_updated_at
    BEFORE UPDATE ON audit_alcohol_use_disorders_identification_test.who_audit_screen
    FOR EACH ROW
    EXECUTE FUNCTION audit_alcohol_use_disorders_identification_test.set_updated_at();

COMMENT ON TABLE audit_alcohol_use_disorders_identification_test.who_audit_screen IS 'Full 10-item WHO AUDIT alcohol screening record.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.q1_frequency IS '1. How often do you have a drink containing alcohol?';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.q2_typical_units IS '2. How many standard drinks on a typical drinking day?';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.q3_binge_freq IS '3. How often have you had 6+ drinks on one occasion?';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.q4_impaired_control IS '4. Unable to stop drinking once started (past year)?';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.q5_failed_expectations IS '5. Failed to do what was normally expected because of drinking?';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.q6_morning_drink IS '6. Needed a first drink in the morning to get going?';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.q7_guilt_remorse IS '7. Feeling of guilt or remorse after drinking?';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.q8_blackouts IS '8. Unable to remember what happened the night before?';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.q9_alcohol_injury IS '9. Have you or someone else been injured because of your drinking?';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.q10_others_concerned IS '10. Has a relative, friend, or clinician been concerned about your drinking?';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen.clinical_notes IS 'Clinical notes.';
