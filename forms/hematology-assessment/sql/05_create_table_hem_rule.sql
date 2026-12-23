CREATE TABLE hematology_assessment.hem_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    -- Human-readable rule code (e.g. 'HEM-001'). Stable identifier.
    code TEXT NOT NULL UNIQUE,
    -- Rule metadata
    category        TEXT NOT NULL,
    description     TEXT NOT NULL,
    concern_level   TEXT NOT NULL CHECK (concern_level IN ('high', 'medium', 'low'))
);

-- Auto-update updated_at on every row change
CREATE TRIGGER trigger_hem_rule_updated_at
    BEFORE UPDATE ON hematology_assessment.hem_rule
    FOR EACH ROW EXECUTE FUNCTION hematology_assessment.set_updated_at();

-- ──────────────────────────────────────────────────────────────
-- Seed all 21 hematology rules
-- ──────────────────────────────────────────────────────────────

-- HIGH CONCERN (HEM-001 to HEM-005)
INSERT INTO hematology_assessment.hem_rule (code, category, description, concern_level) VALUES
    ('HEM-001', 'Blood Count',  'Critical hemoglobin level (<7 g/dL) - severe anemia',                          'high'),
    ('HEM-002', 'Blood Count',  'Severe thrombocytopenia (platelets <20 x10^9/L) - bleeding risk',              'high'),
    ('HEM-003', 'Blood Count',  'Severe leukocytosis (WBC >30 x10^9/L) - possible malignancy',                 'high'),
    ('HEM-004', 'Coagulation',  'Critically elevated INR (>4.0) - major hemorrhage risk',                       'high'),
    ('HEM-005', 'Coagulation',  'Severely low fibrinogen (<100 mg/dL) - DIC risk',                              'high');

-- MEDIUM CONCERN (HEM-006 to HEM-014)
INSERT INTO hematology_assessment.hem_rule (code, category, description, concern_level) VALUES
    ('HEM-006', 'Blood Count',  'Moderate anemia (hemoglobin 7-10 g/dL)',                                       'medium'),
    ('HEM-007', 'Blood Count',  'Moderate thrombocytopenia (platelets 20-50 x10^9/L)',                          'medium'),
    ('HEM-008', 'Blood Count',  'Leukopenia (WBC <4.0 x10^9/L) - infection risk',                              'medium'),
    ('HEM-009', 'Blood Count',  'Microcytosis (MCV <80 fL) - possible iron deficiency',                        'medium'),
    ('HEM-010', 'Blood Count',  'Macrocytosis (MCV >100 fL) - possible B12/folate deficiency',                 'medium'),
    ('HEM-011', 'Coagulation',  'Elevated INR (1.5-4.0) - coagulopathy',                                       'medium'),
    ('HEM-012', 'Coagulation',  'Elevated D-dimer (>2.0 mg/L) - thrombotic concern',                           'medium'),
    ('HEM-013', 'Iron Studies', 'Severely depleted ferritin (<10 ng/mL) - iron deficiency',                     'medium'),
    ('HEM-014', 'Iron Studies', 'Iron overload (ferritin >500 ng/mL) - hemochromatosis risk',                   'medium');

-- OTHER RULES (HEM-015 to HEM-021)
INSERT INTO hematology_assessment.hem_rule (code, category, description, concern_level) VALUES
    ('HEM-015', 'Blood Count',  'Two or more of hemoglobin, white cells and platelets out of range', 'medium'),
    ('HEM-016', 'Blood Count',  'All entered blood count results within the reference range', 'low'),
    ('HEM-017', 'Coagulation',  'All entered coagulation results within the reference range', 'low'),
    ('HEM-018', 'Iron Studies', 'All entered iron results within the reference range', 'low'),
    ('HEM-019', 'Coagulation',  'Mildly elevated D-dimer (0.5-2.0 mg/L) - monitor', 'low'),
    ('HEM-020', 'Blood Count',  'Elevated RDW (>14.5%) - anisocytosis', 'low'),
    ('HEM-021', 'Blood Count',  'Severe leukopenia (WBC <1.0 x10^9/L) - infection risk', 'high');

COMMENT ON TABLE hematology_assessment.hem_rule IS
    'Catalogue of 21 hematology rules evaluated during grading.';
COMMENT ON COLUMN hematology_assessment.hem_rule.code IS
    'Human-readable rule code (e.g. HEM-001). UNIQUE stable identifier used by application code and audit records.';
COMMENT ON COLUMN hematology_assessment.hem_rule.category IS
    'Clinical category (e.g. Blood Count, Coagulation, Iron Studies).';
COMMENT ON COLUMN hematology_assessment.hem_rule.description IS
    'Human-readable description of the rule condition.';
COMMENT ON COLUMN hematology_assessment.hem_rule.concern_level IS
    'Concern level: high, medium, or low.';
COMMENT ON COLUMN hematology_assessment.hem_rule.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN hematology_assessment.hem_rule.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN hematology_assessment.hem_rule.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN hematology_assessment.hem_rule.deleted_at IS
    'Timestamp when this row was deleted.';
