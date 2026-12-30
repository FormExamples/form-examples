CREATE TABLE mast_cell_activation_syndrome_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES mast_cell_activation_syndrome_assessment.assessment(id) ON DELETE CASCADE,
    total_symptom_score INTEGER
        CHECK (total_symptom_score >= 0),
    dermatological_score INTEGER NOT NULL DEFAULT 0
        CHECK (dermatological_score >= 0),
    gastrointestinal_score INTEGER NOT NULL DEFAULT 0
        CHECK (gastrointestinal_score >= 0),
    cardiovascular_score INTEGER NOT NULL DEFAULT 0
        CHECK (cardiovascular_score >= 0),
    respiratory_score INTEGER NOT NULL DEFAULT 0
        CHECK (respiratory_score >= 0),
    neurological_score INTEGER NOT NULL DEFAULT 0
        CHECK (neurological_score >= 0),
    organ_system_count INTEGER NOT NULL DEFAULT 0
        CHECK (organ_system_count >= 0 AND organ_system_count <= 5),
    severity_level VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (severity_level IN ('mild', 'moderate', 'severe', '')),
    trigger_count INTEGER NOT NULL DEFAULT 0
        CHECK (trigger_count >= 0),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON mast_cell_activation_syndrome_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION mast_cell_activation_syndrome_assessment.set_updated_at();

COMMENT ON TABLE mast_cell_activation_syndrome_assessment.grade IS
    'Computed MCAS symptom grading result across multiple organ systems. One-to-one child of assessment.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.total_symptom_score IS
    'Total cumulative symptom severity score across all organ systems. Null while an answer it needs is missing.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.dermatological_score IS
    'Symptom severity score for dermatological system.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.gastrointestinal_score IS
    'Symptom severity score for gastrointestinal system.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.cardiovascular_score IS
    'Symptom severity score for cardiovascular system.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.respiratory_score IS
    'Symptom severity score for respiratory system.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.neurological_score IS
    'Symptom severity score for neurological system.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.organ_system_count IS
    'Number of organ systems affected (0-5).';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.severity_level IS
    'Overall severity classification: mild, moderate, or severe.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.trigger_count IS
    'Number of identified symptom triggers.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN mast_cell_activation_syndrome_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
