-- Computed Clinical Dehydration Scale (CDS) for Children grading result.

CREATE TABLE clinical_dehydration_scale_for_children.paediatric_cds_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    paediatric_cds_id UUID NOT NULL UNIQUE REFERENCES clinical_dehydration_scale_for_children.paediatric_cds(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('no-dehydration', 'some-dehydration', 'moderate-to-severe-dehydration', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_paediatric_cds_grade_updated_at
    BEFORE UPDATE ON clinical_dehydration_scale_for_children.paediatric_cds_grade
    FOR EACH ROW
    EXECUTE FUNCTION clinical_dehydration_scale_for_children.set_updated_at();

COMMENT ON TABLE clinical_dehydration_scale_for_children.paediatric_cds_grade IS 'Computed Clinical Dehydration Scale (CDS) for Children grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds_grade.paediatric_cds_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds_grade.score IS 'Clinical Dehydration Scale score (0-8).';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds_grade.risk_band IS 'Paediatric dehydration band.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds_grade.recommended_action IS 'Recommended rehydration therapy.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
