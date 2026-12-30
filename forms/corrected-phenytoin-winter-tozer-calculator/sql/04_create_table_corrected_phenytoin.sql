-- Main Corrected Phenytoin Calculator (Winter-Tozer / Sheiner-Tozer) record.

CREATE TABLE corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES corrected_phenytoin_winter_tozer_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES corrected_phenytoin_winter_tozer_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('neurology', 'pharmacy', 'icu', '')),
    measured_phenytoin_mg_l NUMERIC(5,1) CHECK (measured_phenytoin_mg_l IS NULL OR measured_phenytoin_mg_l BETWEEN 0.5 AND 80),
    serum_albumin_g_l NUMERIC(4,1) CHECK (serum_albumin_g_l IS NULL OR serum_albumin_g_l BETWEEN 10 AND 60),
    crcl_under_10 VARCHAR(5) NOT NULL DEFAULT '' CHECK (crcl_under_10 IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_corrected_phenytoin_patient_id ON corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin (patient_id);
CREATE INDEX idx_corrected_phenytoin_clinician_id ON corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin (clinician_id);

CREATE TRIGGER trg_corrected_phenytoin_updated_at
    BEFORE UPDATE ON corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin
    FOR EACH ROW
    EXECUTE FUNCTION corrected_phenytoin_winter_tozer_calculator.set_updated_at();

COMMENT ON TABLE corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin IS 'Winter-Tozer albumin-adjusted phenytoin TDM record.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.measured_phenytoin_mg_l IS 'Measured total phenytoin (mg/L).';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.serum_albumin_g_l IS 'Serum albumin (g/L).';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.crcl_under_10 IS 'CrCl under 10 mL/min (ESRD).';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin.clinical_notes IS 'TDM interpretation notes.';
