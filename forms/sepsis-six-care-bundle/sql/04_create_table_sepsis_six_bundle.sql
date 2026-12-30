-- Main Sepsis Six 1-Hour Care Bundle record.

CREATE TABLE sepsis_six_care_bundle.sepsis_six_bundle (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES sepsis_six_care_bundle.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES sepsis_six_care_bundle.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency-department', 'acute-medical-unit', 'inpatient-ward', 'icu', '')),
    oxygen_given VARCHAR(20) NOT NULL DEFAULT '' CHECK (oxygen_given IN ('completed', 'not-applicable', 'pending-or-missed', '')),
    blood_cultures_taken VARCHAR(20) NOT NULL DEFAULT '' CHECK (blood_cultures_taken IN ('completed', 'pending-or-missed', '')),
    iv_antibiotics_given VARCHAR(20) NOT NULL DEFAULT '' CHECK (iv_antibiotics_given IN ('completed', 'pending-or-missed', '')),
    iv_fluids_started VARCHAR(20) NOT NULL DEFAULT '' CHECK (iv_fluids_started IN ('completed', 'not-applicable', 'pending-or-missed', '')),
    lactate_measured VARCHAR(20) NOT NULL DEFAULT '' CHECK (lactate_measured IN ('completed', 'pending-or-missed', '')),
    urine_output_monitored VARCHAR(20) NOT NULL DEFAULT '' CHECK (urine_output_monitored IN ('completed', 'pending-or-missed', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_sepsis_six_bundle_patient_id ON sepsis_six_care_bundle.sepsis_six_bundle (patient_id);
CREATE INDEX idx_sepsis_six_bundle_clinician_id ON sepsis_six_care_bundle.sepsis_six_bundle (clinician_id);

CREATE TRIGGER trg_sepsis_six_bundle_updated_at
    BEFORE UPDATE ON sepsis_six_care_bundle.sepsis_six_bundle
    FOR EACH ROW
    EXECUTE FUNCTION sepsis_six_care_bundle.set_updated_at();

COMMENT ON TABLE sepsis_six_care_bundle.sepsis_six_bundle IS 'Sepsis Six 1-hour resuscitation bundle record.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.oxygen_given IS 'Sepsis Six element 1: oxygen.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.blood_cultures_taken IS 'Sepsis Six element 2: blood cultures.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.iv_antibiotics_given IS 'Sepsis Six element 3: IV antibiotics.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.iv_fluids_started IS 'Sepsis Six element 4: IV fluids.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.lactate_measured IS 'Sepsis Six element 5: lactate.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.urine_output_monitored IS 'Sepsis Six element 6: urine output.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle.clinical_notes IS 'Clinical notes.';
