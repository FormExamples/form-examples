CREATE TABLE birth_control_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES birth_control_assessment.assessment(id) ON DELETE CASCADE,
    mec_category_coc VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (mec_category_coc IN ('1', '2', '3', '4', '')),
    mec_category_pop VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (mec_category_pop IN ('1', '2', '3', '4', '')),
    mec_category_implant VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (mec_category_implant IN ('1', '2', '3', '4', '')),
    mec_category_injection VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (mec_category_injection IN ('1', '2', '3', '4', '')),
    mec_category_iud VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (mec_category_iud IN ('1', '2', '3', '4', '')),
    mec_category_ius VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (mec_category_ius IN ('1', '2', '3', '4', '')),
    overall_risk_level VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (overall_risk_level IN ('low', 'moderate', 'high', 'critical', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON birth_control_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION birth_control_assessment.set_updated_at();

COMMENT ON TABLE birth_control_assessment.grade IS
    'Computed UK MEC grading result. MEC categories 1-4 per contraceptive method. One-to-one child of assessment.';
COMMENT ON COLUMN birth_control_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN birth_control_assessment.grade.mec_category_coc IS
    'UK MEC category for combined oral contraception: 1, 2, 3, 4, or empty.';
COMMENT ON COLUMN birth_control_assessment.grade.mec_category_pop IS
    'UK MEC category for progestogen-only pill: 1, 2, 3, 4, or empty.';
COMMENT ON COLUMN birth_control_assessment.grade.mec_category_implant IS
    'UK MEC category for contraceptive implant: 1, 2, 3, 4, or empty.';
COMMENT ON COLUMN birth_control_assessment.grade.mec_category_injection IS
    'UK MEC category for injectable contraception: 1, 2, 3, 4, or empty.';
COMMENT ON COLUMN birth_control_assessment.grade.mec_category_iud IS
    'UK MEC category for copper IUD: 1, 2, 3, 4, or empty.';
COMMENT ON COLUMN birth_control_assessment.grade.mec_category_ius IS
    'UK MEC category for hormonal IUS: 1, 2, 3, 4, or empty.';
COMMENT ON COLUMN birth_control_assessment.grade.overall_risk_level IS
    'Overall risk level based on worst MEC category: low, moderate, high, critical, or empty.';
COMMENT ON COLUMN birth_control_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN birth_control_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN birth_control_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN birth_control_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN birth_control_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN birth_control_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN birth_control_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
