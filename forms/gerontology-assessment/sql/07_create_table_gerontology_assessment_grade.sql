CREATE TABLE gerontology_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES gerontology_assessment.assessment(id) ON DELETE CASCADE,
    cfs_score INTEGER
        CHECK (cfs_score >= 1 AND cfs_score <= 9),
    cfs_category VARCHAR(40) NOT NULL DEFAULT ''
        CHECK (cfs_category IN ('very-fit', 'fit', 'managing-well', 'living-with-very-mild-frailty', 'living-with-mild-frailty', 'living-with-moderate-frailty', 'living-with-severe-frailty', 'living-with-very-severe-frailty', 'terminally-ill', '')),
    functional_domain_score INTEGER
        CHECK (functional_domain_score IS NULL OR functional_domain_score >= 0),
    cognitive_domain_score INTEGER
        CHECK (cognitive_domain_score IS NULL OR cognitive_domain_score >= 0),
    mobility_domain_score INTEGER
        CHECK (mobility_domain_score IS NULL OR mobility_domain_score >= 0),
    nutrition_domain_score INTEGER
        CHECK (nutrition_domain_score IS NULL OR nutrition_domain_score >= 0),
    polypharmacy_domain_score INTEGER
        CHECK (polypharmacy_domain_score IS NULL OR polypharmacy_domain_score >= 0),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON gerontology_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION gerontology_assessment.set_updated_at();

COMMENT ON TABLE gerontology_assessment.grade IS
    'Computed Clinical Frailty Scale result. CFS 1 = Very fit, 4 = Vulnerable, 7 = Severely frail, 9 = Terminally ill. One-to-one child of assessment.';
COMMENT ON COLUMN gerontology_assessment.grade.cfs_score IS
    'Clinical Frailty Scale score (1-9). Null while an answer it needs is missing.';
COMMENT ON COLUMN gerontology_assessment.grade.cfs_category IS
    'CFS category, as named in version 2.0 of the scale: very-fit, fit, managing-well, living-with-very-mild-frailty, living-with-mild-frailty, living-with-moderate-frailty, living-with-severe-frailty, living-with-very-severe-frailty, terminally-ill, or empty string.';
COMMENT ON COLUMN gerontology_assessment.grade.functional_domain_score IS
    'Sub-score for the functional assessment domain, NULL if not yet scored.';
COMMENT ON COLUMN gerontology_assessment.grade.cognitive_domain_score IS
    'Sub-score for the cognitive screening domain, NULL if not yet scored.';
COMMENT ON COLUMN gerontology_assessment.grade.mobility_domain_score IS
    'Sub-score for the mobility and falls domain, NULL if not yet scored.';
COMMENT ON COLUMN gerontology_assessment.grade.nutrition_domain_score IS
    'Sub-score for the nutrition domain, NULL if not yet scored.';
COMMENT ON COLUMN gerontology_assessment.grade.polypharmacy_domain_score IS
    'Sub-score for the polypharmacy review domain, NULL if not yet scored.';
COMMENT ON COLUMN gerontology_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN gerontology_assessment.grade.assessment_id IS
    'Foreign key to the assessment table.';
COMMENT ON COLUMN gerontology_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN gerontology_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN gerontology_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN gerontology_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN gerontology_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN gerontology_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
