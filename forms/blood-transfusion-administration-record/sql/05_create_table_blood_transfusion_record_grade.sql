-- Computed Blood Transfusion Administration Record grading result.

CREATE TABLE blood_transfusion_administration_record.blood_transfusion_record_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    blood_transfusion_record_id UUID NOT NULL UNIQUE REFERENCES blood_transfusion_administration_record.blood_transfusion_record(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('safe-completed', 'pause-clinical-review', 'do-not-transfuse', 'stop-emergency-reaction', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_blood_transfusion_record_grade_updated_at
    BEFORE UPDATE ON blood_transfusion_administration_record.blood_transfusion_record_grade
    FOR EACH ROW
    EXECUTE FUNCTION blood_transfusion_administration_record.set_updated_at();

COMMENT ON TABLE blood_transfusion_administration_record.blood_transfusion_record_grade IS 'Computed Blood Transfusion Administration Record grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record_grade.blood_transfusion_record_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record_grade.score IS 'Safety risk score (0 = safe/completed).';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record_grade.risk_band IS 'Transfusion safety status.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record_grade.recommended_action IS 'Recommended haemovigilance action.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN blood_transfusion_administration_record.blood_transfusion_record_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
