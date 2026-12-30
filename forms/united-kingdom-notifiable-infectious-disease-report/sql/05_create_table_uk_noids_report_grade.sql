-- Computed UK Notifiable Infectious Disease Report (UKHSA NOIDS) grading result.

CREATE TABLE united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    uk_noids_report_id UUID NOT NULL UNIQUE REFERENCES united_kingdom_notifiable_infectious_disease_report.uk_noids_report(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('not-statutorily-notifiable', 'written-notification-within-3-days', 'urgent-telephone-ukhsa-now', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_uk_noids_report_grade_updated_at
    BEFORE UPDATE ON united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_notifiable_infectious_disease_report.set_updated_at();

COMMENT ON TABLE united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade IS 'Computed UK Notifiable Infectious Disease Report (UKHSA NOIDS) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade.uk_noids_report_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade.score IS 'NOIDS escalation priority score (0-9).';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade.risk_band IS 'UKHSA reporting urgency band.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade.recommended_action IS 'Recommended UKHSA notification action.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
