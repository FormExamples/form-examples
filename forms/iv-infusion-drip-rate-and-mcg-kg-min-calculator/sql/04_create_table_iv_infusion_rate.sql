-- Main IV Infusion Pump Rate (mL/hr) & mcg/kg/min Calculator record.

CREATE TABLE iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES iv_infusion_drip_rate_and_mcg_kg_min_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES iv_infusion_drip_rate_and_mcg_kg_min_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('icu', 'emergency', 'anaesthetics', '')),
    weight_kg NUMERIC(5,1) CHECK (weight_kg IS NULL OR weight_kg BETWEEN 2 AND 250),
    target_mcg_kg_min NUMERIC(6,2) CHECK (target_mcg_kg_min IS NULL OR target_mcg_kg_min BETWEEN 0.01 AND 500),
    drug_amount_mg NUMERIC(7,2) CHECK (drug_amount_mg IS NULL OR drug_amount_mg BETWEEN 0.5 AND 2000),
    diluent_volume_ml NUMERIC(6,1) CHECK (diluent_volume_ml IS NULL OR diluent_volume_ml BETWEEN 10 AND 1000),
    is_vasopressor_or_high_alert VARCHAR(5) NOT NULL DEFAULT '' CHECK (is_vasopressor_or_high_alert IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_iv_infusion_rate_patient_id ON iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate (patient_id);
CREATE INDEX idx_iv_infusion_rate_clinician_id ON iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate (clinician_id);

CREATE TRIGGER trg_iv_infusion_rate_updated_at
    BEFORE UPDATE ON iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate
    FOR EACH ROW
    EXECUTE FUNCTION iv_infusion_drip_rate_and_mcg_kg_min_calculator.set_updated_at();

COMMENT ON TABLE iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate IS 'Weight-based continuous IV infusion rate calculation record.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.weight_kg IS 'Patient weight (kg).';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.target_mcg_kg_min IS 'Target dose (mcg/kg/min).';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.drug_amount_mg IS 'Total drug amount (mg).';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.diluent_volume_ml IS 'Total diluent volume (mL).';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.is_vasopressor_or_high_alert IS 'Vasopressor or high-alert infusion.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate.clinical_notes IS 'Infusion safety notes.';
