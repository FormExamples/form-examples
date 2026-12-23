CREATE TABLE ergonomic_assessment.assessment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    -- Foreign key to the patient this assessment belongs to
    patient_id          UUID NOT NULL REFERENCES ergonomic_assessment.patient(id) ON DELETE CASCADE,
    -- Assessment status tracking
    status              TEXT NOT NULL DEFAULT 'in_progress'
                        CHECK (status IN ('in_progress', 'completed', 'reviewed')),
    neck_score INTEGER CHECK (neck_score >= 1 AND neck_score <= 3),
    trunk_score INTEGER CHECK (trunk_score >= 1 AND trunk_score <= 5),
    leg_score INTEGER CHECK (leg_score >= 1 AND leg_score <= 4),
    upper_arm_score INTEGER CHECK (upper_arm_score >= 1 AND upper_arm_score <= 6),
    lower_arm_score INTEGER CHECK (lower_arm_score >= 1 AND lower_arm_score <= 2),
    wrist_score INTEGER CHECK (wrist_score >= 1 AND wrist_score <= 3),
    load_weight_kg NUMERIC(6,1) CHECK (load_weight_kg >= 0),
    shock_force TEXT NOT NULL DEFAULT '' CHECK (shock_force IN ('yes', 'no', '')),
    coupling_quality TEXT NOT NULL DEFAULT '' CHECK (coupling_quality IN ('good', 'fair', 'poor', 'unacceptable', '')),
    static_posture TEXT NOT NULL DEFAULT '' CHECK (static_posture IN ('yes', 'no', '')),
    repeated_small_movements TEXT NOT NULL DEFAULT '' CHECK (repeated_small_movements IN ('yes', 'no', '')),
    rapid_posture_change TEXT NOT NULL DEFAULT '' CHECK (rapid_posture_change IN ('yes', 'no', ''))
);

-- Index for the most common query: all assessments for a patient
CREATE INDEX index_assessment_patient_id ON ergonomic_assessment.assessment(patient_id);

-- Auto-update updated_at on every row change
CREATE TRIGGER trigger_assessment_updated_at
    BEFORE UPDATE ON ergonomic_assessment.assessment
    FOR EACH ROW EXECUTE FUNCTION ergonomic_assessment.set_updated_at();

COMMENT ON TABLE ergonomic_assessment.assessment IS
    'A single ergonomic assessment visit. Child tables hold section-specific data.';
COMMENT ON COLUMN ergonomic_assessment.assessment.patient_id IS
    'FK to patient. One patient may have many assessments.';
COMMENT ON COLUMN ergonomic_assessment.assessment.status IS
    'Workflow status: in_progress (patient filling in), completed (submitted), reviewed (clinician signed off).';
COMMENT ON COLUMN ergonomic_assessment.assessment.neck_score IS
    'REBA neck score (1-3), as judged by the assessor.';
COMMENT ON COLUMN ergonomic_assessment.assessment.trunk_score IS
    'REBA trunk score (1-5), as judged by the assessor.';
COMMENT ON COLUMN ergonomic_assessment.assessment.leg_score IS
    'REBA leg score (1-4), as judged by the assessor.';
COMMENT ON COLUMN ergonomic_assessment.assessment.upper_arm_score IS
    'REBA upper arm score (1-6), as judged by the assessor.';
COMMENT ON COLUMN ergonomic_assessment.assessment.lower_arm_score IS
    'REBA lower arm score (1-2), as judged by the assessor.';
COMMENT ON COLUMN ergonomic_assessment.assessment.wrist_score IS
    'REBA wrist score (1-3), as judged by the assessor.';
COMMENT ON COLUMN ergonomic_assessment.assessment.load_weight_kg IS
    'Weight of the load handled, in kg.';
COMMENT ON COLUMN ergonomic_assessment.assessment.shock_force IS
    'Shock or rapid build-up of force: yes, no, or empty string if unanswered.';
COMMENT ON COLUMN ergonomic_assessment.assessment.coupling_quality IS
    'REBA coupling (grip): good, fair, poor, unacceptable, or empty string if unanswered.';
COMMENT ON COLUMN ergonomic_assessment.assessment.static_posture IS
    'A posture is held for longer than 1 minute: yes, no, or empty string if unanswered.';
COMMENT ON COLUMN ergonomic_assessment.assessment.repeated_small_movements IS
    'Small-range actions are repeated more than 4 times a minute: yes, no, or empty string if unanswered.';
COMMENT ON COLUMN ergonomic_assessment.assessment.rapid_posture_change IS
    'Rapid large changes in posture, or an unstable base: yes, no, or empty string if unanswered.';
COMMENT ON COLUMN ergonomic_assessment.assessment.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ergonomic_assessment.assessment.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN ergonomic_assessment.assessment.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN ergonomic_assessment.assessment.deleted_at IS
    'Timestamp when this row was deleted.';
