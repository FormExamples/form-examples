-- Main US FMLA Medical Certification — Family Member (Form WH-380-F) record.

CREATE TABLE united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_states_fmla_family_care_certification_wh_380_f.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_states_fmla_family_care_certification_wh_380_f.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'specialty-clinic', 'hospital-discharge', '')),
    qualifying_family_relationship VARCHAR(5) NOT NULL DEFAULT '' CHECK (qualifying_family_relationship IN ('yes', 'no', '')),
    serious_health_condition VARCHAR(5) NOT NULL DEFAULT '' CHECK (serious_health_condition IN ('yes', 'no', '')),
    care_needed_from_employee VARCHAR(5) NOT NULL DEFAULT '' CHECK (care_needed_from_employee IN ('yes', 'no', '')),
    leave_schedule VARCHAR(25) NOT NULL DEFAULT '' CHECK (leave_schedule IN ('continuous', 'intermittent-or-reduced', 'none-needed', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_us_fmla_wh380f_patient_id ON united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f (patient_id);
CREATE INDEX idx_us_fmla_wh380f_clinician_id ON united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f (clinician_id);

CREATE TRIGGER trg_us_fmla_wh380f_updated_at
    BEFORE UPDATE ON united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f
    FOR EACH ROW
    EXECUTE FUNCTION united_states_fmla_family_care_certification_wh_380_f.set_updated_at();

COMMENT ON TABLE united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f IS 'US DOL Form WH-380-F family-care FMLA medical certification record.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.qualifying_family_relationship IS 'Qualifying FMLA family relationship.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.serious_health_condition IS 'Serious Health Condition met.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.care_needed_from_employee IS 'Employee care needed.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.leave_schedule IS 'Certified leave schedule.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.us_fmla_wh380f.clinical_notes IS 'Provider certification notes.';
