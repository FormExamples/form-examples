-- Main Ganzoni Formula IV Iron Deficit Calculator record.

CREATE TABLE ganzoni_iron_deficit_calculator.ganzoni_iron (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES ganzoni_iron_deficit_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES ganzoni_iron_deficit_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('haematology', 'gastroenterology', 'obstetrics', 'pre-op-clinic', '')),
    weight_kg NUMERIC(5,1) CHECK (weight_kg IS NULL OR weight_kg BETWEEN 10 AND 200),
    target_hb_g_dl NUMERIC(4,1) CHECK (target_hb_g_dl IS NULL OR target_hb_g_dl BETWEEN 10 AND 17),
    actual_hb_g_dl NUMERIC(4,1) CHECK (actual_hb_g_dl IS NULL OR actual_hb_g_dl BETWEEN 3 AND 18),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_ganzoni_iron_patient_id ON ganzoni_iron_deficit_calculator.ganzoni_iron (patient_id);
CREATE INDEX idx_ganzoni_iron_clinician_id ON ganzoni_iron_deficit_calculator.ganzoni_iron (clinician_id);

CREATE TRIGGER trg_ganzoni_iron_updated_at
    BEFORE UPDATE ON ganzoni_iron_deficit_calculator.ganzoni_iron
    FOR EACH ROW
    EXECUTE FUNCTION ganzoni_iron_deficit_calculator.set_updated_at();

COMMENT ON TABLE ganzoni_iron_deficit_calculator.ganzoni_iron IS 'Ganzoni formula intravenous iron deficit calculation record.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.weight_kg IS 'Body weight (kg).';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.target_hb_g_dl IS 'Target haemoglobin (g/dL).';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.actual_hb_g_dl IS 'Actual haemoglobin (g/dL).';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron.clinical_notes IS 'Iron infusion notes.';
