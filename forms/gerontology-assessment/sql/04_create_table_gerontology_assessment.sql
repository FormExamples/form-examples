CREATE TABLE gerontology_assessment.assessment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    patient_id UUID NOT NULL
        REFERENCES gerontology_assessment.patient(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'submitted', 'reviewed', 'urgent')),
    clinical_frailty_scale VARCHAR(1) NOT NULL DEFAULT ''
        CHECK (clinical_frailty_scale IN ('1', '2', '3', '4', '5', '6', '7', '8', '9', ''))
);

CREATE TRIGGER trigger_assessment_updated_at
    BEFORE UPDATE ON gerontology_assessment.assessment
    FOR EACH ROW
    EXECUTE FUNCTION gerontology_assessment.set_updated_at();

COMMENT ON TABLE gerontology_assessment.assessment IS
    'Gerontology assessment using the Clinical Frailty Scale. Parent entity for all assessment sections.';
COMMENT ON COLUMN gerontology_assessment.assessment.patient_id IS
    'Foreign key to the patient who owns this assessment.';
COMMENT ON COLUMN gerontology_assessment.assessment.status IS
    'Lifecycle status: draft, submitted, reviewed, or urgent.';
COMMENT ON COLUMN gerontology_assessment.assessment.clinical_frailty_scale IS
    'Clinical Frailty Scale score, 1 to 9, as judged by the clinician. Empty when not recorded.';

COMMENT ON COLUMN gerontology_assessment.assessment.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN gerontology_assessment.assessment.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN gerontology_assessment.assessment.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN gerontology_assessment.assessment.deleted_at IS
    'Timestamp when this row was deleted.';
