-- Main Free Water Deficit Calculator in Hypernatraemia record.

CREATE TABLE free_water_deficit_calculator.free_water_deficit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES free_water_deficit_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES free_water_deficit_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('icu', 'acute-medicine', 'geriatrics', '')),
    weight_kg NUMERIC(5,1) CHECK (weight_kg IS NULL OR weight_kg BETWEEN 3 AND 250),
    serum_sodium_mmol_l NUMERIC(5,1) CHECK (serum_sodium_mmol_l IS NULL OR serum_sodium_mmol_l BETWEEN 120 AND 200),
    tbw_group VARCHAR(20) NOT NULL DEFAULT '' CHECK (tbw_group IN ('adult-male', 'adult-female', 'elderly-male', 'elderly-female', 'child', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_free_water_deficit_patient_id ON free_water_deficit_calculator.free_water_deficit (patient_id);
CREATE INDEX idx_free_water_deficit_clinician_id ON free_water_deficit_calculator.free_water_deficit (clinician_id);

CREATE TRIGGER trg_free_water_deficit_updated_at
    BEFORE UPDATE ON free_water_deficit_calculator.free_water_deficit
    FOR EACH ROW
    EXECUTE FUNCTION free_water_deficit_calculator.set_updated_at();

COMMENT ON TABLE free_water_deficit_calculator.free_water_deficit IS 'Hypernatraemia free-water deficit calculation record.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.weight_kg IS 'Body weight in kg.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.serum_sodium_mmol_l IS 'Current serum sodium (mmol/L).';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.tbw_group IS 'TBW factor group.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit.clinical_notes IS 'Fluid prescription notes.';
