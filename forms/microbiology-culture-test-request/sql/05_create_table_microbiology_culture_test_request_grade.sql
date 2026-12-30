-- Computed grading result for a microbiology culture request (four-axis engine).

CREATE TABLE microbiology_culture_test_request.microbiology_culture_test_request_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    microbiology_culture_test_request_id UUID NOT NULL UNIQUE
        REFERENCES microbiology_culture_test_request.microbiology_culture_test_request(id) ON DELETE CASCADE,

    -- Axis A: appropriateness (1-9 ordinal, anchored on UKHSA SMI specimen /
    -- indication match; there is no single published microbiology 1-9 score, so
    -- this is an indication-and-specimen appropriateness anchor analogous to ACR).
    appropriateness_score INTEGER
        CHECK (appropriateness_score IS NULL OR appropriateness_score BETWEEN 1 AND 9),
    appropriateness_band VARCHAR(25) NOT NULL DEFAULT ''
        CHECK (appropriateness_band IN ('usually-appropriate', 'may-be-appropriate', 'usually-not-appropriate', '')),

    -- Axis B: pre-analytical / specimen safety
    preanalytical_band VARCHAR(15) NOT NULL DEFAULT ''
        CHECK (preanalytical_band IN ('ok', 'caution', 'reject-risk', '')),

    -- Axis C: request completeness
    completeness_percent INTEGER
        CHECK (completeness_percent IS NULL OR completeness_percent BETWEEN 0 AND 100),

    -- Axis D: triage priority
    triage_tier VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (triage_tier IN ('routine', 'urgent', 'stat', '')),
    target_timeframe VARCHAR(50) NOT NULL DEFAULT '',

    recommendation VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (recommendation IN ('accept', 'query-referrer', 'redirect', 'reject', '')),
    clinician_notes TEXT NOT NULL DEFAULT '',
    signed_at TIMESTAMPTZ,
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_microbiology_culture_test_request_grade_updated_at
    BEFORE UPDATE ON microbiology_culture_test_request.microbiology_culture_test_request_grade
    FOR EACH ROW
    EXECUTE FUNCTION microbiology_culture_test_request.set_updated_at();

COMMENT ON TABLE microbiology_culture_test_request.microbiology_culture_test_request_grade IS
    'Computed four-axis grading result: appropriateness (1-9 anchored on UKHSA SMI specimen / indication match), pre-analytical / specimen safety, request completeness, and triage priority.';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.updated_at IS
    'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.deleted_at IS
    'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.microbiology_culture_test_request_id IS
    'Foreign key to the parent request (unique, 1:1).';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.appropriateness_score IS
    'Appropriateness score (1-9) anchored on UKHSA SMI specimen / indication match. No single published microbiology 1-9 score exists; this anchors on specimen-and-indication appropriateness analogous to the ACR scale.';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.appropriateness_band IS
    'Appropriateness band: usually-appropriate (7-9), may-be-appropriate (4-6), usually-not-appropriate (1-3).';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.preanalytical_band IS
    'Pre-analytical / specimen safety band: ok, caution, reject-risk (specimen type/timing/transport correct? sampled before antibiotics? collected?).';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.completeness_percent IS
    'Request completeness as a percentage of mandatory fields (0-100).';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.triage_tier IS
    'Assigned triage tier: routine, urgent, stat.';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.target_timeframe IS
    'Target timeframe for processing implied by the triage tier (e.g. suspected sepsis -> stat / within the hour).';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.recommendation IS
    'Vetting recommendation: accept, query-referrer, redirect, reject.';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.clinician_notes IS
    'Free-text vetting notes.';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.signed_at IS
    'Timestamp of vetting clinician electronic signature.';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.graded_at IS
    'Timestamp when the engine last computed the result.';

COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN microbiology_culture_test_request.microbiology_culture_test_request_grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
