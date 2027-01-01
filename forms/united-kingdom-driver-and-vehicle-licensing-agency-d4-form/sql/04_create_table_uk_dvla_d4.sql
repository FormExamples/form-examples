-- Main UK DVLA D4 Form — Group 2 (Lorry/Bus) Medical Examination record.

CREATE TABLE united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4 (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_kingdom_driver_and_vehicle_licensing_agency_d4_form.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_kingdom_driver_and_vehicle_licensing_agency_d4_form.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('occupational-health', 'primary-care', 'private-medical', '')),
    vision_standard_met VARCHAR(5) NOT NULL DEFAULT '' CHECK (vision_standard_met IN ('yes', 'no', '')),
    neurological_clear VARCHAR(5) NOT NULL DEFAULT '' CHECK (neurological_clear IN ('yes', 'no', '')),
    cardiac_bp_clear VARCHAR(5) NOT NULL DEFAULT '' CHECK (cardiac_bp_clear IN ('yes', 'no', '')),
    sleep_apnoea_controlled VARCHAR(5) NOT NULL DEFAULT '' CHECK (sleep_apnoea_controlled IN ('yes', 'no', '')),
    diabetes_status VARCHAR(30) NOT NULL DEFAULT '' CHECK (diabetes_status IN ('none-or-diet', 'other-medication', 'insulin-or-hypo-risk', 'standard-not-met', '')),
    psychiatric_substance_clear VARCHAR(5) NOT NULL DEFAULT '' CHECK (psychiatric_substance_clear IN ('yes', 'no', '')),
    musculoskeletal_clear VARCHAR(5) NOT NULL DEFAULT '' CHECK (musculoskeletal_clear IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_uk_dvla_d4_patient_id ON united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4 (patient_id);
CREATE INDEX idx_uk_dvla_d4_clinician_id ON united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4 (clinician_id);

CREATE TRIGGER trg_uk_dvla_d4_updated_at
    BEFORE UPDATE ON united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_driver_and_vehicle_licensing_agency_d4_form.set_updated_at();

COMMENT ON TABLE united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4 IS 'UK DVLA D4 Group 2 vocational driver medical examination record.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.vision_standard_met IS 'Group 2 vision standard met.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.neurological_clear IS 'Neurological section clear.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.cardiac_bp_clear IS 'Cardiac & BP <180/100 clear.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.sleep_apnoea_controlled IS 'Sleep apnoea / daytime sleepiness clear.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.diabetes_status IS 'Diabetes treatment and whether the Group 2 standard is met.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.psychiatric_substance_clear IS 'Psychiatric & substance history clear.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.musculoskeletal_clear IS 'Musculoskeletal function adequate.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4.clinical_notes IS 'Examiner findings.';
