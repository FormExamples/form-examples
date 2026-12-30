-- Main Inpatient Medication Administration Record (MAR) Safety Check record.

CREATE TABLE medication_administration_record.mar_safety_record (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES medication_administration_record.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES medication_administration_record.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('inpatient-ward', 'icu', 'emergency', 'care-home', '')),
    five_rights_verified VARCHAR(5) NOT NULL DEFAULT '' CHECK (five_rights_verified IN ('yes', 'no', '')),
    allergy_checked VARCHAR(5) NOT NULL DEFAULT '' CHECK (allergy_checked IN ('yes', 'no', '')),
    high_alert_double_checked VARCHAR(25) NOT NULL DEFAULT '' CHECK (high_alert_double_checked IN ('not-applicable', 'double-checked', 'missing-double-check', '')),
    administration_status VARCHAR(30) NOT NULL DEFAULT '' CHECK (administration_status IN ('given-on-time', 'withheld-clinical-reason', 'omitted-critical-dose', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_mar_safety_record_patient_id ON medication_administration_record.mar_safety_record (patient_id);
CREATE INDEX idx_mar_safety_record_clinician_id ON medication_administration_record.mar_safety_record (clinician_id);

CREATE TRIGGER trg_mar_safety_record_updated_at
    BEFORE UPDATE ON medication_administration_record.mar_safety_record
    FOR EACH ROW
    EXECUTE FUNCTION medication_administration_record.set_updated_at();

COMMENT ON TABLE medication_administration_record.mar_safety_record IS 'Inpatient Medication Administration Record (MAR) safety verification record.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.five_rights_verified IS 'Five Rights verified.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.allergy_checked IS 'Allergies verified.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.high_alert_double_checked IS 'High-alert double-check status.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.administration_status IS 'Administration outcome.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record.clinical_notes IS 'MAR notes.';
