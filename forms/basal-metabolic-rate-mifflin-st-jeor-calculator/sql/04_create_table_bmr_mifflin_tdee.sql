-- Main Basal Metabolic Rate (Mifflin-St Jeor) & TDEE Calculator record.

CREATE TABLE basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES basal_metabolic_rate_mifflin_st_jeor_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES basal_metabolic_rate_mifflin_st_jeor_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('dietetics', 'primary-care', 'sports-medicine', '')),
    age_years INTEGER CHECK (age_years IS NULL OR age_years BETWEEN 18 AND 110),
    weight_kg NUMERIC(5,1) CHECK (weight_kg IS NULL OR weight_kg BETWEEN 25 AND 250),
    height_cm NUMERIC(5,1) CHECK (height_cm IS NULL OR height_cm BETWEEN 120 AND 230),
    sex VARCHAR(10) NOT NULL DEFAULT '' CHECK (sex IN ('male', 'female', '')),
    activity_level VARCHAR(20) NOT NULL DEFAULT '' CHECK (activity_level IN ('sedentary', 'lightly-active', 'moderately-active', 'very-active', 'extra-active', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_bmr_mifflin_tdee_patient_id ON basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee (patient_id);
CREATE INDEX idx_bmr_mifflin_tdee_clinician_id ON basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee (clinician_id);

CREATE TRIGGER trg_bmr_mifflin_tdee_updated_at
    BEFORE UPDATE ON basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee
    FOR EACH ROW
    EXECUTE FUNCTION basal_metabolic_rate_mifflin_st_jeor_calculator.set_updated_at();

COMMENT ON TABLE basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee IS 'Mifflin-St Jeor BMR and TDEE energy requirement record.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.age_years IS 'Age in years.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.weight_kg IS 'Body weight (kg).';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.height_cm IS 'Height (cm).';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.sex IS 'Biological sex.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.activity_level IS 'Physical activity multiplier tier.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee.clinical_notes IS 'Dietetics notes.';
