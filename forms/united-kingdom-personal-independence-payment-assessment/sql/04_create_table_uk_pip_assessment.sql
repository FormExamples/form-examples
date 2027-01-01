-- Main United Kingdom Personal Independence Payment (PIP2) Assessment record.

CREATE TABLE united_kingdom_personal_independence_payment_assessment.uk_pip_assessment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_kingdom_personal_independence_payment_assessment.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_kingdom_personal_independence_payment_assessment.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('dwp-assessment', 'welfare-advice', 'self-assessment', 'occupational-therapy', '')),
    preparing_food VARCHAR(5) NOT NULL DEFAULT '' CHECK (preparing_food IN ('0', '2', '4', '8', '')),
    taking_nutrition VARCHAR(5) NOT NULL DEFAULT '' CHECK (taking_nutrition IN ('0', '2', '4', '6', '8', '10', '')),
    managing_therapy VARCHAR(5) NOT NULL DEFAULT '' CHECK (managing_therapy IN ('0', '1', '2', '4', '6', '8', '')),
    washing_bathing VARCHAR(5) NOT NULL DEFAULT '' CHECK (washing_bathing IN ('0', '2', '3', '4', '8', '')),
    managing_toilet VARCHAR(5) NOT NULL DEFAULT '' CHECK (managing_toilet IN ('0', '2', '4', '6', '8', '')),
    dressing_undressing VARCHAR(5) NOT NULL DEFAULT '' CHECK (dressing_undressing IN ('0', '2', '4', '8', '')),
    communicating_verbally VARCHAR(5) NOT NULL DEFAULT '' CHECK (communicating_verbally IN ('0', '2', '4', '8', '12', '')),
    reading_understanding VARCHAR(5) NOT NULL DEFAULT '' CHECK (reading_understanding IN ('0', '2', '4', '8', '')),
    engaging_face_to_face VARCHAR(5) NOT NULL DEFAULT '' CHECK (engaging_face_to_face IN ('0', '2', '4', '8', '')),
    budgeting_decisions VARCHAR(5) NOT NULL DEFAULT '' CHECK (budgeting_decisions IN ('0', '2', '4', '6', '8', '')),
    planning_following_journeys VARCHAR(5) NOT NULL DEFAULT '' CHECK (planning_following_journeys IN ('0', '4', '8', '10', '12', '')),
    moving_around VARCHAR(5) NOT NULL DEFAULT '' CHECK (moving_around IN ('0', '4', '8', '10', '12', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_uk_pip_assessment_patient_id ON united_kingdom_personal_independence_payment_assessment.uk_pip_assessment (patient_id);
CREATE INDEX idx_uk_pip_assessment_clinician_id ON united_kingdom_personal_independence_payment_assessment.uk_pip_assessment (clinician_id);

CREATE TRIGGER trg_uk_pip_assessment_updated_at
    BEFORE UPDATE ON united_kingdom_personal_independence_payment_assessment.uk_pip_assessment
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_personal_independence_payment_assessment.set_updated_at();

COMMENT ON TABLE united_kingdom_personal_independence_payment_assessment.uk_pip_assessment IS 'UK Personal Independence Payment (PIP2) 12-activity functional assessment record.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.preparing_food IS 'PIP Daily Living: 1. Preparing food.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.taking_nutrition IS 'PIP Daily Living: 2. Taking nutrition.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.managing_therapy IS 'PIP Daily Living: 3. Managing therapy or monitoring a health condition.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.washing_bathing IS 'PIP Daily Living: 4. Washing and bathing.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.managing_toilet IS 'PIP Daily Living: 5. Managing toilet needs or incontinence.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.dressing_undressing IS 'PIP Daily Living: 6. Dressing and undressing.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.communicating_verbally IS 'PIP Daily Living: 7. Communicating verbally.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.reading_understanding IS 'PIP Daily Living: 8. Reading and understanding signs/symbols/words.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.engaging_face_to_face IS 'PIP Daily Living: 9. Engaging with other people face to face.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.budgeting_decisions IS 'PIP Daily Living: 10. Making budgeting decisions.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.planning_following_journeys IS 'PIP Mobility: 11. Planning and following journeys.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.moving_around IS 'PIP Mobility: 12. Moving around.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment.clinical_notes IS 'Supporting functional evidence.';
