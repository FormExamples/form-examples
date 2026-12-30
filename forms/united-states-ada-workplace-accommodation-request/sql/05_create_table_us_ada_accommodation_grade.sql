-- Computed United States ADA Workplace Accommodation Request grading result.

CREATE TABLE united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    us_ada_accommodation_id UUID NOT NULL UNIQUE REFERENCES united_states_ada_workplace_accommodation_request.us_ada_accommodation(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('ready-to-implement', 'interactive-process-pending', 'legal-alternative-review', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_us_ada_accommodation_grade_updated_at
    BEFORE UPDATE ON united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade
    FOR EACH ROW
    EXECUTE FUNCTION united_states_ada_workplace_accommodation_request.set_updated_at();

COMMENT ON TABLE united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade IS 'Computed United States ADA Workplace Accommodation Request grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade.us_ada_accommodation_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade.score IS 'Readiness score (0-3).';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade.risk_band IS 'Interactive-process outcome band.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade.recommended_action IS 'Recommended ADA next step.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
