-- Main UK DVLA FEP1 Form — Epilepsy & Seizure Fitness to Drive record.

CREATE TABLE united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1 (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('neurology', 'primary-care', 'emergency', '')),
    licence_group VARCHAR(10) NOT NULL DEFAULT '' CHECK (licence_group IN ('group-1', 'group-2', '')),
    seizure_history VARCHAR(45) NOT NULL DEFAULT '' CHECK (seizure_history IN ('seizure-free-over-12m', 'asleep-only-pattern-over-1y', 'first-unprovoked-under-6m', 'established-epilepsy-seizure-under-12m', '')),
    medication_withdrawal_active VARCHAR(5) NOT NULL DEFAULT '' CHECK (medication_withdrawal_active IN ('yes', 'no', '')),
    structural_brain_lesion VARCHAR(5) NOT NULL DEFAULT '' CHECK (structural_brain_lesion IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_uk_dvla_fep1_patient_id ON united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1 (patient_id);
CREATE INDEX idx_uk_dvla_fep1_clinician_id ON united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1 (clinician_id);

CREATE TRIGGER trg_uk_dvla_fep1_updated_at
    BEFORE UPDATE ON united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.set_updated_at();

COMMENT ON TABLE united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1 IS 'UK DVLA FEP1 epilepsy and seizure fitness-to-drive record.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.licence_group IS 'DVLA licence group.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.seizure_history IS 'Seizure recency and classification.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.medication_withdrawal_active IS 'ASM withdrawal active.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.structural_brain_lesion IS 'High-risk structural lesion or EEG.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_fep1_form.uk_dvla_fep1.clinical_notes IS 'DVLA counselling notes.';
