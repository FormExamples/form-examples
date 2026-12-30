-- Main Absolute Neutrophil Count (ANC) & Neutropenic Sepsis Calculator record.

CREATE TABLE absolute_neutrophil_count_calculator.anc_neutrophil (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES absolute_neutrophil_count_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES absolute_neutrophil_count_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('oncology', 'haematology', 'emergency', '')),
    wbc_10e9_l NUMERIC(5,2) CHECK (wbc_10e9_l IS NULL OR wbc_10e9_l BETWEEN 0 AND 200),
    segmented_neutrophils_pct NUMERIC(5,1) CHECK (segmented_neutrophils_pct IS NULL OR segmented_neutrophils_pct BETWEEN 0 AND 100),
    bands_pct NUMERIC(5,1) CHECK (bands_pct IS NULL OR bands_pct BETWEEN 0 AND 100),
    febrile_or_unwell VARCHAR(5) NOT NULL DEFAULT '' CHECK (febrile_or_unwell IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_anc_neutrophil_patient_id ON absolute_neutrophil_count_calculator.anc_neutrophil (patient_id);
CREATE INDEX idx_anc_neutrophil_clinician_id ON absolute_neutrophil_count_calculator.anc_neutrophil (clinician_id);

CREATE TRIGGER trg_anc_neutrophil_updated_at
    BEFORE UPDATE ON absolute_neutrophil_count_calculator.anc_neutrophil
    FOR EACH ROW
    EXECUTE FUNCTION absolute_neutrophil_count_calculator.set_updated_at();

COMMENT ON TABLE absolute_neutrophil_count_calculator.anc_neutrophil IS 'Absolute Neutrophil Count (ANC) calculation record.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.wbc_10e9_l IS 'Total WBC (10^9/L).';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.segmented_neutrophils_pct IS 'Segmented neutrophils (%).';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.bands_pct IS 'Band neutrophils (%).';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.febrile_or_unwell IS 'Fever or sepsis signs present.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil.clinical_notes IS 'Haematology/oncology notes.';
