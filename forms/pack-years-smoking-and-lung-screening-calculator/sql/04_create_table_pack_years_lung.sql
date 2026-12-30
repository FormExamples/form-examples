-- Main Smoking Pack-Years & Lung Cancer Screening Eligibility Calculator record.

CREATE TABLE pack_years_smoking_and_lung_screening_calculator.pack_years_lung (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES pack_years_smoking_and_lung_screening_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES pack_years_smoking_and_lung_screening_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'respiratory', 'oncology', '')),
    age_years INTEGER CHECK (age_years IS NULL OR age_years BETWEEN 16 AND 110),
    cigarettes_per_day INTEGER CHECK (cigarettes_per_day IS NULL OR cigarettes_per_day BETWEEN 0 AND 120),
    years_smoked INTEGER CHECK (years_smoked IS NULL OR years_smoked BETWEEN 0 AND 90),
    years_since_quit INTEGER CHECK (years_since_quit IS NULL OR years_since_quit BETWEEN 0 AND 80),
    smoking_status VARCHAR(10) NOT NULL DEFAULT '' CHECK (smoking_status IN ('never', 'former', 'current', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_pack_years_lung_patient_id ON pack_years_smoking_and_lung_screening_calculator.pack_years_lung (patient_id);
CREATE INDEX idx_pack_years_lung_clinician_id ON pack_years_smoking_and_lung_screening_calculator.pack_years_lung (clinician_id);

CREATE TRIGGER trg_pack_years_lung_updated_at
    BEFORE UPDATE ON pack_years_smoking_and_lung_screening_calculator.pack_years_lung
    FOR EACH ROW
    EXECUTE FUNCTION pack_years_smoking_and_lung_screening_calculator.set_updated_at();

COMMENT ON TABLE pack_years_smoking_and_lung_screening_calculator.pack_years_lung IS 'Smoking pack-years and lung-cancer screening eligibility record.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.age_years IS 'Age in years.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.cigarettes_per_day IS 'Average cigarettes per day.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.years_smoked IS 'Total years smoked.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.years_since_quit IS 'Years since quitting.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.smoking_status IS 'Current smoking status.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung.clinical_notes IS 'Smoking cessation notes.';
