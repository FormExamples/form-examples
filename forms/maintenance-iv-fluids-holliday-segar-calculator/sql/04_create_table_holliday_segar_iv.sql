-- Main Maintenance IV Fluids Calculator (Holliday-Segar 4-2-1 Rule) record.

CREATE TABLE maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES maintenance_iv_fluids_holliday_segar_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES maintenance_iv_fluids_holliday_segar_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('paediatrics', 'emergency', 'surgical-ward', '')),
    weight_kg NUMERIC(5,1) CHECK (weight_kg IS NULL OR weight_kg BETWEEN 1 AND 200),
    fluid_restriction VARCHAR(20) NOT NULL DEFAULT '' CHECK (fluid_restriction IN ('full-maintenance', 'two-thirds', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_holliday_segar_iv_patient_id ON maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv (patient_id);
CREATE INDEX idx_holliday_segar_iv_clinician_id ON maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv (clinician_id);

CREATE TRIGGER trg_holliday_segar_iv_updated_at
    BEFORE UPDATE ON maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv
    FOR EACH ROW
    EXECUTE FUNCTION maintenance_iv_fluids_holliday_segar_calculator.set_updated_at();

COMMENT ON TABLE maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv IS 'Holliday-Segar 4-2-1 intravenous maintenance fluid calculation record.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.weight_kg IS 'Body weight in kg.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.fluid_restriction IS 'Full vs 2/3 restricted maintenance.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv.clinical_notes IS 'IV fluid order notes.';
