-- Main Blood Transfusion Administration Record record.

CREATE TABLE blood_transfusion_administration_record.blood_transfusion_record (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES blood_transfusion_administration_record.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES blood_transfusion_administration_record.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('inpatient-ward', 'operating-theatre', 'emergency-department', 'day-unit', 'icu', '')),
    component_type VARCHAR(20) NOT NULL DEFAULT '' CHECK (component_type IN ('red-cells', 'platelets', 'ffp', 'cryoprecipitate', '')),
    unit_donation_number VARCHAR(64) NOT NULL DEFAULT '',
    two_person_id_verified VARCHAR(5) NOT NULL DEFAULT '' CHECK (two_person_id_verified IN ('yes', 'no', '')),
    blood_group_compatibility_checked VARCHAR(5) NOT NULL DEFAULT '' CHECK (blood_group_compatibility_checked IN ('yes', 'no', '')),
    expiry_and_visual_integrity_ok VARCHAR(5) NOT NULL DEFAULT '' CHECK (expiry_and_visual_integrity_ok IN ('yes', 'no', '')),
    special_requirements_checked VARCHAR(5) NOT NULL DEFAULT '' CHECK (special_requirements_checked IN ('yes', 'no', '')),
    informed_consent_documented VARCHAR(5) NOT NULL DEFAULT '' CHECK (informed_consent_documented IN ('yes', 'no', '')),
    baseline_obs_recorded VARCHAR(5) NOT NULL DEFAULT '' CHECK (baseline_obs_recorded IN ('yes', 'no', '')),
    fifteen_min_obs_recorded VARCHAR(5) NOT NULL DEFAULT '' CHECK (fifteen_min_obs_recorded IN ('yes', 'no', '')),
    within_four_hour_window VARCHAR(5) NOT NULL DEFAULT '' CHECK (within_four_hour_window IN ('yes', 'no', '')),
    reaction_severity VARCHAR(25) NOT NULL DEFAULT '' CHECK (reaction_severity IN ('none', 'mild-febrile-allergic', 'severe-or-anaphylaxis', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_blood_transfusion_record_patient_id ON blood_transfusion_administration_record.blood_transfusion_record (patient_id);
CREATE INDEX idx_blood_transfusion_record_clinician_id ON blood_transfusion_administration_record.blood_transfusion_record (clinician_id);

CREATE TRIGGER trg_blood_transfusion_record_updated_at
    BEFORE UPDATE ON blood_transfusion_administration_record.blood_transfusion_record
    FOR EACH ROW
    EXECUTE FUNCTION blood_transfusion_administration_record.set_updated_at();

COMMENT ON TABLE blood_transfusion_administration_record.blood_transfusion_record IS 'Bedside blood transfusion administration and haemovigilance record.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.component_type IS 'Blood component administered.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.unit_donation_number IS 'ISBT-128 unit donation identifier.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.two_person_id_verified IS 'Bedside patient ID verified.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.blood_group_compatibility_checked IS 'ABO/RhD compatibility verified.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.expiry_and_visual_integrity_ok IS 'Unit expiry and visual check passed.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.special_requirements_checked IS 'Special blood requirements verified.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.informed_consent_documented IS 'Transfusion consent documented.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.baseline_obs_recorded IS 'Baseline pre-transfusion obs recorded.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.fifteen_min_obs_recorded IS '15-minute obs recorded.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.within_four_hour_window IS 'Completed within 4-hour storage window.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.reaction_severity IS 'Suspected acute transfusion reaction severity.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record.clinical_notes IS 'Clinical notes.';
