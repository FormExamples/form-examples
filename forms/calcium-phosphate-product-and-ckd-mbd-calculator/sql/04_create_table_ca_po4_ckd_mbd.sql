-- Main CKD-MBD Calcium-Phosphate Product (Ca × PO₄) Calculator record.

CREATE TABLE calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES calcium_phosphate_product_and_ckd_mbd_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES calcium_phosphate_product_and_ckd_mbd_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('nephrology', 'dialysis', '')),
    corrected_calcium_mmol_l NUMERIC(4,2) CHECK (corrected_calcium_mmol_l IS NULL OR corrected_calcium_mmol_l BETWEEN 0.5 AND 6.0),
    serum_phosphate_mmol_l NUMERIC(4,2) CHECK (serum_phosphate_mmol_l IS NULL OR serum_phosphate_mmol_l BETWEEN 0.3 AND 5.0),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_ca_po4_ckd_mbd_patient_id ON calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd (patient_id);
CREATE INDEX idx_ca_po4_ckd_mbd_clinician_id ON calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd (clinician_id);

CREATE TRIGGER trg_ca_po4_ckd_mbd_updated_at
    BEFORE UPDATE ON calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd
    FOR EACH ROW
    EXECUTE FUNCTION calcium_phosphate_product_and_ckd_mbd_calculator.set_updated_at();

COMMENT ON TABLE calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd IS 'CKD-MBD calcium-phosphate product calculation record.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.corrected_calcium_mmol_l IS 'Corrected serum calcium (mmol/L).';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.serum_phosphate_mmol_l IS 'Serum phosphate (mmol/L).';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd.clinical_notes IS 'CKD-MBD notes.';
