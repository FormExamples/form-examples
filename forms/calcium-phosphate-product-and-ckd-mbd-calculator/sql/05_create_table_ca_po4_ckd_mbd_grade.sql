-- Computed CKD-MBD Calcium-Phosphate Product (Ca × PO₄) Calculator grading result.

CREATE TABLE calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    ca_po4_ckd_mbd_id UUID NOT NULL UNIQUE REFERENCES calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd(id) ON DELETE CASCADE,

    score NUMERIC(6,2),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('within-ckd-mbd-targets', 'individual-mineral-abnormality', 'high-vascular-calcification-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_ca_po4_ckd_mbd_grade_updated_at
    BEFORE UPDATE ON calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade
    FOR EACH ROW
    EXECUTE FUNCTION calcium_phosphate_product_and_ckd_mbd_calculator.set_updated_at();

COMMENT ON TABLE calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade IS 'Computed CKD-MBD Calcium-Phosphate Product (Ca × PO₄) Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade.ca_po4_ckd_mbd_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade.score IS 'Calcium-Phosphate product (mmol2/L2).';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade.risk_band IS 'CKD-MBD calcification risk band.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade.recommended_action IS 'Recommended CKD-MBD management.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN calcium_phosphate_product_and_ckd_mbd_calculator.ca_po4_ckd_mbd_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
