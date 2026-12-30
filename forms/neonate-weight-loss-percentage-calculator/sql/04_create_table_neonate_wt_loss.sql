-- Main Newborn Postnatal Weight-Loss Percentage Calculator record.

CREATE TABLE neonate_weight_loss_percentage_calculator.neonate_wt_loss (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES neonate_weight_loss_percentage_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES neonate_weight_loss_percentage_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('postnatal-ward', 'paediatric-ed', 'nicu', '')),
    birth_weight_grams INTEGER CHECK (birth_weight_grams IS NULL OR birth_weight_grams BETWEEN 400 AND 6500),
    current_weight_grams INTEGER CHECK (current_weight_grams IS NULL OR current_weight_grams BETWEEN 400 AND 8000),
    postnatal_age_days INTEGER CHECK (postnatal_age_days IS NULL OR postnatal_age_days BETWEEN 0 AND 42),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_neonate_wt_loss_patient_id ON neonate_weight_loss_percentage_calculator.neonate_wt_loss (patient_id);
CREATE INDEX idx_neonate_wt_loss_clinician_id ON neonate_weight_loss_percentage_calculator.neonate_wt_loss (clinician_id);

CREATE TRIGGER trg_neonate_wt_loss_updated_at
    BEFORE UPDATE ON neonate_weight_loss_percentage_calculator.neonate_wt_loss
    FOR EACH ROW
    EXECUTE FUNCTION neonate_weight_loss_percentage_calculator.set_updated_at();

COMMENT ON TABLE neonate_weight_loss_percentage_calculator.neonate_wt_loss IS 'Newborn postnatal percentage weight-loss calculation record.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.birth_weight_grams IS 'Birth weight in grams.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.current_weight_grams IS 'Current weight in grams.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.postnatal_age_days IS 'Postnatal age in days.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss.clinical_notes IS 'Feeding assessment notes.';
