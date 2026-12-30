CREATE TABLE contraception_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES contraception_assessment.assessment(id) ON DELETE CASCADE,
    overall_highest_ukmec_category INTEGER
        CHECK (overall_highest_ukmec_category >= 1 AND overall_highest_ukmec_category <= 4),
    ukmec_cocp INTEGER
        CHECK (ukmec_cocp IS NULL OR (ukmec_cocp >= 1 AND ukmec_cocp <= 4)),
    ukmec_pop INTEGER
        CHECK (ukmec_pop IS NULL OR (ukmec_pop >= 1 AND ukmec_pop <= 4)),
    ukmec_patch INTEGER
        CHECK (ukmec_patch IS NULL OR (ukmec_patch >= 1 AND ukmec_patch <= 4)),
    ukmec_ring INTEGER
        CHECK (ukmec_ring IS NULL OR (ukmec_ring >= 1 AND ukmec_ring <= 4)),
    ukmec_injection INTEGER
        CHECK (ukmec_injection IS NULL OR (ukmec_injection >= 1 AND ukmec_injection <= 4)),
    ukmec_implant INTEGER
        CHECK (ukmec_implant IS NULL OR (ukmec_implant >= 1 AND ukmec_implant <= 4)),
    ukmec_cu_iud INTEGER
        CHECK (ukmec_cu_iud IS NULL OR (ukmec_cu_iud >= 1 AND ukmec_cu_iud <= 4)),
    ukmec_lng_ius INTEGER
        CHECK (ukmec_lng_ius IS NULL OR (ukmec_lng_ius >= 1 AND ukmec_lng_ius <= 4)),
    ukmec_condom_male INTEGER
        CHECK (ukmec_condom_male IS NULL OR (ukmec_condom_male >= 1 AND ukmec_condom_male <= 4)),
    ukmec_condom_female INTEGER
        CHECK (ukmec_condom_female IS NULL OR (ukmec_condom_female >= 1 AND ukmec_condom_female <= 4)),
    ukmec_diaphragm INTEGER
        CHECK (ukmec_diaphragm IS NULL OR (ukmec_diaphragm >= 1 AND ukmec_diaphragm <= 4)),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON contraception_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION contraception_assessment.set_updated_at();

COMMENT ON TABLE contraception_assessment.grade IS
    'Computed UKMEC grading result per contraceptive method. UKMEC 1 = no restriction, 2 = advantages outweigh risks, 3 = risks outweigh advantages, 4 = unacceptable health risk. One-to-one child of assessment.';
COMMENT ON COLUMN contraception_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN contraception_assessment.grade.overall_highest_ukmec_category IS
    'Highest UKMEC category across all methods (1-4). Null while an answer it needs is missing.';
COMMENT ON COLUMN contraception_assessment.grade.ukmec_cocp IS
    'UKMEC category for combined oral contraceptive pill (1-4).';
COMMENT ON COLUMN contraception_assessment.grade.ukmec_pop IS
    'UKMEC category for progestogen-only pill (1-4).';
COMMENT ON COLUMN contraception_assessment.grade.ukmec_patch IS
    'UKMEC category for contraceptive patch (1-4).';
COMMENT ON COLUMN contraception_assessment.grade.ukmec_ring IS
    'UKMEC category for vaginal ring (1-4).';
COMMENT ON COLUMN contraception_assessment.grade.ukmec_injection IS
    'UKMEC category for progestogen-only injectable (1-4).';
COMMENT ON COLUMN contraception_assessment.grade.ukmec_implant IS
    'UKMEC category for subdermal implant (1-4).';
COMMENT ON COLUMN contraception_assessment.grade.ukmec_cu_iud IS
    'UKMEC category for copper intrauterine device (1-4).';
COMMENT ON COLUMN contraception_assessment.grade.ukmec_lng_ius IS
    'UKMEC category for levonorgestrel intrauterine system (1-4).';
COMMENT ON COLUMN contraception_assessment.grade.ukmec_condom_male IS
    'UKMEC category for male condom (1-4).';
COMMENT ON COLUMN contraception_assessment.grade.ukmec_condom_female IS
    'UKMEC category for female condom (1-4).';
COMMENT ON COLUMN contraception_assessment.grade.ukmec_diaphragm IS
    'UKMEC category for diaphragm or cap (1-4).';
COMMENT ON COLUMN contraception_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN contraception_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN contraception_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN contraception_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN contraception_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN contraception_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN contraception_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
