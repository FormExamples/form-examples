-- Main Systemic Corticosteroid Dose Equivalence & Adrenal Safety Calculator record.

CREATE TABLE corticosteroid_equivalence_calculator.steroid_equiv_calc (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES corticosteroid_equivalence_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES corticosteroid_equivalence_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('endocrinology', 'pharmacy', 'rheumatology', '')),
    corticosteroid_agent VARCHAR(25) NOT NULL DEFAULT '' CHECK (corticosteroid_agent IN ('hydrocortisone', 'prednisolone', 'methylprednisolone', 'dexamethasone', '')),
    daily_dose_mg NUMERIC(6,2) CHECK (daily_dose_mg IS NULL OR daily_dose_mg BETWEEN 0.25 AND 1000),
    duration_weeks INTEGER CHECK (duration_weeks IS NULL OR duration_weeks BETWEEN 0 AND 520),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_steroid_equiv_calc_patient_id ON corticosteroid_equivalence_calculator.steroid_equiv_calc (patient_id);
CREATE INDEX idx_steroid_equiv_calc_clinician_id ON corticosteroid_equivalence_calculator.steroid_equiv_calc (clinician_id);

CREATE TRIGGER trg_steroid_equiv_calc_updated_at
    BEFORE UPDATE ON corticosteroid_equivalence_calculator.steroid_equiv_calc
    FOR EACH ROW
    EXECUTE FUNCTION corticosteroid_equivalence_calculator.set_updated_at();

COMMENT ON TABLE corticosteroid_equivalence_calculator.steroid_equiv_calc IS 'Systemic corticosteroid dose equivalence and adrenal-suppression record.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.corticosteroid_agent IS 'Systemic corticosteroid.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.daily_dose_mg IS 'Daily corticosteroid dose (mg).';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.duration_weeks IS 'Treatment duration (weeks).';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc.clinical_notes IS 'Steroid taper / safety notes.';
