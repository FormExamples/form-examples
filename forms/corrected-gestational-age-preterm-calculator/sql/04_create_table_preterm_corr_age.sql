-- Main Preterm Infant Corrected Gestational Age Calculator record.

CREATE TABLE corrected_gestational_age_preterm_calculator.preterm_corr_age (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES corrected_gestational_age_preterm_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES corrected_gestational_age_preterm_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('neonatal-follow-up', 'paediatrics', 'primary-care', '')),
    chronological_age_weeks INTEGER CHECK (chronological_age_weeks IS NULL OR chronological_age_weeks BETWEEN 0 AND 156),
    gestation_at_birth_weeks INTEGER CHECK (gestation_at_birth_weeks IS NULL OR gestation_at_birth_weeks BETWEEN 22 AND 42),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_preterm_corr_age_patient_id ON corrected_gestational_age_preterm_calculator.preterm_corr_age (patient_id);
CREATE INDEX idx_preterm_corr_age_clinician_id ON corrected_gestational_age_preterm_calculator.preterm_corr_age (clinician_id);

CREATE TRIGGER trg_preterm_corr_age_updated_at
    BEFORE UPDATE ON corrected_gestational_age_preterm_calculator.preterm_corr_age
    FOR EACH ROW
    EXECUTE FUNCTION corrected_gestational_age_preterm_calculator.set_updated_at();

COMMENT ON TABLE corrected_gestational_age_preterm_calculator.preterm_corr_age IS 'Preterm infant corrected gestational age calculation record.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.chronological_age_weeks IS 'Chronological age (weeks).';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.gestation_at_birth_weeks IS 'Gestational age at birth (weeks).';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age.clinical_notes IS 'Developmental follow-up notes.';
