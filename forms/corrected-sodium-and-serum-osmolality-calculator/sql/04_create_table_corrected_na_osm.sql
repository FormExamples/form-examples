-- Main Corrected Sodium & Serum Osmolality Calculator record.

CREATE TABLE corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES corrected_sodium_and_serum_osmolality_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES corrected_sodium_and_serum_osmolality_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency', 'acute-medicine', 'icu', 'endocrinology', '')),
    measured_sodium_mmol_l NUMERIC(5,1) CHECK (measured_sodium_mmol_l IS NULL OR measured_sodium_mmol_l BETWEEN 90 AND 200),
    glucose_mmol_l NUMERIC(5,1) CHECK (glucose_mmol_l IS NULL OR glucose_mmol_l BETWEEN 0.5 AND 100),
    urea_mmol_l NUMERIC(5,1) CHECK (urea_mmol_l IS NULL OR urea_mmol_l BETWEEN 0.5 AND 80),
    measured_osmolality_mosm_kg NUMERIC(5,1) CHECK (measured_osmolality_mosm_kg IS NULL OR measured_osmolality_mosm_kg BETWEEN 200 AND 500),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_corrected_na_osm_patient_id ON corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm (patient_id);
CREATE INDEX idx_corrected_na_osm_clinician_id ON corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm (clinician_id);

CREATE TRIGGER trg_corrected_na_osm_updated_at
    BEFORE UPDATE ON corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm
    FOR EACH ROW
    EXECUTE FUNCTION corrected_sodium_and_serum_osmolality_calculator.set_updated_at();

COMMENT ON TABLE corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm IS 'Corrected sodium and serum osmolality calculation record.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.measured_sodium_mmol_l IS 'Measured serum sodium (mmol/L).';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.glucose_mmol_l IS 'Serum glucose (mmol/L).';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.urea_mmol_l IS 'Serum urea (mmol/L).';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.measured_osmolality_mosm_kg IS 'Measured serum osmolality (mOsm/kg).';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm.clinical_notes IS 'Clinical notes.';
