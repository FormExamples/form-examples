CREATE TABLE attention_deficit_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES attention_deficit_assessment.assessment(id) ON DELETE CASCADE,
    part_a_darkly_shaded_count INTEGER
        CHECK (part_a_darkly_shaded_count IS NULL OR (part_a_darkly_shaded_count >= 0 AND part_a_darkly_shaded_count <= 6)),
    screening_result VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (screening_result IN ('unlikely', 'highly-consistent', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON attention_deficit_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION attention_deficit_assessment.set_updated_at();

COMMENT ON TABLE attention_deficit_assessment.grade IS
    'Computed ASRS v1.1 screening result. Part A: 4+ darkly shaded responses = highly consistent with ADHD diagnosis. One-to-one child of assessment.';
COMMENT ON COLUMN attention_deficit_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN attention_deficit_assessment.grade.part_a_darkly_shaded_count IS
    'Number of Part A responses falling in the darkly shaded (clinically significant) range (0-6). NULL if incomplete.';
COMMENT ON COLUMN attention_deficit_assessment.grade.screening_result IS
    'ASRS screening outcome: highly-consistent (4 or more shaded) or unlikely (fewer than 4). Empty while an answer it needs is missing.';
COMMENT ON COLUMN attention_deficit_assessment.grade.graded_at IS
    'Timestamp when the ASRS grading was computed.';

COMMENT ON COLUMN attention_deficit_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN attention_deficit_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN attention_deficit_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN attention_deficit_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN attention_deficit_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN attention_deficit_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
