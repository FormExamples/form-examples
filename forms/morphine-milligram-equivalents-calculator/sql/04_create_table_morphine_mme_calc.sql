-- Main Morphine Milligram Equivalents (MME/day) Calculator record.

CREATE TABLE morphine_milligram_equivalents_calculator.morphine_mme_calc (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES morphine_milligram_equivalents_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES morphine_milligram_equivalents_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('pain-clinic', 'primary-care', 'pharmacy', '')),
    opioid_agent VARCHAR(25) NOT NULL DEFAULT '' CHECK (opioid_agent IN ('morphine-oral', 'oxycodone-oral', 'hydromorphone-oral', 'tramadol-oral', 'codeine-oral', 'fentanyl-patch-mcg-hr', '')),
    daily_dose_amount NUMERIC(7,1) CHECK (daily_dose_amount IS NULL OR daily_dose_amount BETWEEN 0 AND 2000),
    concurrent_benzodiazepine VARCHAR(5) NOT NULL DEFAULT '' CHECK (concurrent_benzodiazepine IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_morphine_mme_calc_patient_id ON morphine_milligram_equivalents_calculator.morphine_mme_calc (patient_id);
CREATE INDEX idx_morphine_mme_calc_clinician_id ON morphine_milligram_equivalents_calculator.morphine_mme_calc (clinician_id);

CREATE TRIGGER trg_morphine_mme_calc_updated_at
    BEFORE UPDATE ON morphine_milligram_equivalents_calculator.morphine_mme_calc
    FOR EACH ROW
    EXECUTE FUNCTION morphine_milligram_equivalents_calculator.set_updated_at();

COMMENT ON TABLE morphine_milligram_equivalents_calculator.morphine_mme_calc IS 'Daily oral Morphine Milligram Equivalents (MME/day) calculation record.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.opioid_agent IS 'Primary opioid agent.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.daily_dose_amount IS 'Daily dose (mg/day or mcg/hr).';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.concurrent_benzodiazepine IS 'Concurrent benzodiazepine therapy.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc.clinical_notes IS 'Opioid stewardship notes.';
