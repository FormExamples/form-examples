-- Main Target Heart Rate & Karvonen Training Zone Calculator record.

CREATE TABLE target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES target_heart_rate_and_karvonen_zone_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES target_heart_rate_and_karvonen_zone_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('cardiac-rehab', 'sports-medicine', 'primary-care', '')),
    age_years INTEGER CHECK (age_years IS NULL OR age_years BETWEEN 12 AND 100),
    resting_heart_rate_bpm INTEGER CHECK (resting_heart_rate_bpm IS NULL OR resting_heart_rate_bpm BETWEEN 35 AND 160),
    target_intensity_pct INTEGER CHECK (target_intensity_pct IS NULL OR target_intensity_pct BETWEEN 40 AND 95),
    on_beta_blocker VARCHAR(5) NOT NULL DEFAULT '' CHECK (on_beta_blocker IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_karvonen_hr_zone_patient_id ON target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone (patient_id);
CREATE INDEX idx_karvonen_hr_zone_clinician_id ON target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone (clinician_id);

CREATE TRIGGER trg_karvonen_hr_zone_updated_at
    BEFORE UPDATE ON target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone
    FOR EACH ROW
    EXECUTE FUNCTION target_heart_rate_and_karvonen_zone_calculator.set_updated_at();

COMMENT ON TABLE target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone IS 'Tanaka Max HR and Karvonen training zone calculation record.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.age_years IS 'Age in years.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.resting_heart_rate_bpm IS 'Resting HR (bpm).';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.target_intensity_pct IS 'Target % HRR.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.on_beta_blocker IS 'Beta-blocker exposure.';
COMMENT ON COLUMN target_heart_rate_and_karvonen_zone_calculator.karvonen_hr_zone.clinical_notes IS 'Exercise prescription notes.';
