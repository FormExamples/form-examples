-- Main Fractional Excretion of Sodium (FENa) & Urea (FEUrea) Calculator record.

CREATE TABLE fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES fractional_excretion_of_sodium_and_urea_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES fractional_excretion_of_sodium_and_urea_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('nephrology', 'acute-medicine', 'icu', '')),
    serum_sodium_mmol_l NUMERIC(5,1) CHECK (serum_sodium_mmol_l IS NULL OR serum_sodium_mmol_l BETWEEN 100 AND 190),
    urine_sodium_mmol_l NUMERIC(5,1) CHECK (urine_sodium_mmol_l IS NULL OR urine_sodium_mmol_l BETWEEN 1 AND 300),
    serum_creatinine_umol_l NUMERIC(6,1) CHECK (serum_creatinine_umol_l IS NULL OR serum_creatinine_umol_l BETWEEN 20 AND 2000),
    urine_creatinine_mmol_l NUMERIC(5,2) CHECK (urine_creatinine_mmol_l IS NULL OR urine_creatinine_mmol_l BETWEEN 0.5 AND 50),
    serum_urea_mmol_l NUMERIC(5,1) CHECK (serum_urea_mmol_l IS NULL OR serum_urea_mmol_l BETWEEN 1 AND 80),
    urine_urea_mmol_l NUMERIC(6,1) CHECK (urine_urea_mmol_l IS NULL OR urine_urea_mmol_l BETWEEN 5 AND 800),
    on_diuretics VARCHAR(5) NOT NULL DEFAULT '' CHECK (on_diuretics IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_fena_feurea_calc_patient_id ON fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc (patient_id);
CREATE INDEX idx_fena_feurea_calc_clinician_id ON fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc (clinician_id);

CREATE TRIGGER trg_fena_feurea_calc_updated_at
    BEFORE UPDATE ON fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc
    FOR EACH ROW
    EXECUTE FUNCTION fractional_excretion_of_sodium_and_urea_calculator.set_updated_at();

COMMENT ON TABLE fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc IS 'FENa and FEUrea acute kidney injury biochemistry record.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.serum_sodium_mmol_l IS 'Serum sodium (mmol/L).';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.urine_sodium_mmol_l IS 'Urine sodium (mmol/L).';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.serum_creatinine_umol_l IS 'Serum creatinine (umol/L).';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.urine_creatinine_mmol_l IS 'Urine creatinine (mmol/L).';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.serum_urea_mmol_l IS 'Serum urea (mmol/L).';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.urine_urea_mmol_l IS 'Urine urea (mmol/L).';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.on_diuretics IS 'Recent diuretic exposure.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc.clinical_notes IS 'AKI workup notes.';
