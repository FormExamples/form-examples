-- Main UK DVLA DIAB1 Form — Diabetes Medical Fitness to Drive record.

CREATE TABLE united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1 (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'diabetes-clinic', 'self-declaration', 'occupational-health', '')),
    licence_group VARCHAR(10) NOT NULL DEFAULT '' CHECK (licence_group IN ('group-1', 'group-2', '')),
    insulin_or_sulphonylurea VARCHAR(20) NOT NULL DEFAULT '' CHECK (insulin_or_sulphonylurea IN ('diet-or-non-hypo', 'sulphonylurea', 'insulin', '')),
    severe_hypo_past_12_months VARCHAR(25) NOT NULL DEFAULT '' CHECK (severe_hypo_past_12_months IN ('none', 'one-episode', 'two-or-more-awake', '')),
    impaired_hypo_awareness VARCHAR(5) NOT NULL DEFAULT '' CHECK (impaired_hypo_awareness IN ('yes', 'no', '')),
    glucose_monitoring_compliant VARCHAR(5) NOT NULL DEFAULT '' CHECK (glucose_monitoring_compliant IN ('yes', 'no', '')),
    visual_or_neuropathy_complication VARCHAR(5) NOT NULL DEFAULT '' CHECK (visual_or_neuropathy_complication IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_uk_dvla_diab1_patient_id ON united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1 (patient_id);
CREATE INDEX idx_uk_dvla_diab1_clinician_id ON united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1 (clinician_id);

CREATE TRIGGER trg_uk_dvla_diab1_updated_at
    BEFORE UPDATE ON united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.set_updated_at();

COMMENT ON TABLE united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1 IS 'UK DVLA DIAB1 diabetes medical fitness to drive record.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.licence_group IS 'DVLA licence group.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.insulin_or_sulphonylurea IS 'Diabetes medication class.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.severe_hypo_past_12_months IS 'Severe hypoglycaemia episodes in past 12 months.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.impaired_hypo_awareness IS 'Impaired hypoglycaemia awareness.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.glucose_monitoring_compliant IS 'Pre-drive and in-drive glucose testing compliance.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.visual_or_neuropathy_complication IS 'Visual or neuropathic complication affecting driving.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1.clinical_notes IS 'Clinical notes.';
