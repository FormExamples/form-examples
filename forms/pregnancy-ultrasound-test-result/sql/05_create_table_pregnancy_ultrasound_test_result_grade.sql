-- Computed Pregnancy Ultrasound Test Result grading result.

CREATE TABLE pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    pregnancy_ultrasound_test_result_id UUID NOT NULL UNIQUE REFERENCES pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result(id) ON DELETE CASCADE,

    result_classification VARCHAR(15) NOT NULL DEFAULT '' CHECK (result_classification IN ('normal', 'abnormal', 'critical', 'inconclusive', '')),
    abnormality_severity VARCHAR(10) NOT NULL DEFAULT '' CHECK (abnormality_severity IN ('none', 'minor', 'moderate', 'major', '')),
    reporting_category VARCHAR(50) NOT NULL DEFAULT '',
    report_completeness_percent INTEGER CHECK (report_completeness_percent IS NULL OR report_completeness_percent BETWEEN 0 AND 100),
    follow_up_urgency VARCHAR(15) NOT NULL DEFAULT '' CHECK (follow_up_urgency IN ('routine', 'recommended', 'urgent', 'critical-alert', '')),
    target_timeframe VARCHAR(50) NOT NULL DEFAULT '',
    recommended_action VARCHAR(500) NOT NULL DEFAULT '',
    recommendation VARCHAR(20) NOT NULL DEFAULT '' CHECK (recommendation IN ('no-action', 'routine-follow-up', 'further-imaging', 'specialist-referral', 'urgent-review', '')),
    clinician_notes TEXT NOT NULL DEFAULT '',
    signed_at TIMESTAMPTZ,
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_pregnancy_ultrasound_test_result_grade_updated_at
    BEFORE UPDATE ON pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade
    FOR EACH ROW
    EXECUTE FUNCTION pregnancy_ultrasound_test_result.set_updated_at();

COMMENT ON TABLE pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade IS 'Computed Pregnancy Ultrasound Test Result grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.pregnancy_ultrasound_test_result_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.result_classification IS 'Axis A overall classification: normal, abnormal, critical, inconclusive.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.abnormality_severity IS 'Axis B abnormality severity: none, minor, moderate, major.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.reporting_category IS 'Axis B structured-reporting category label.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.report_completeness_percent IS 'Axis C report completeness percentage (0-100).';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.follow_up_urgency IS 'Axis D follow-up urgency: routine, recommended, urgent, critical-alert.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.target_timeframe IS 'Target timeframe for the recommended follow-up.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.recommended_action IS 'Axis D concise recommended action derived from urgency.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.recommendation IS 'Overall recommendation: no-action, routine-follow-up, further-imaging, specialist-referral, urgent-review.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.clinician_notes IS 'Free-text interpretation / sign-off notes.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.signed_at IS 'Timestamp of reporting clinician electronic signature.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
