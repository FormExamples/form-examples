-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION findrisc_type_2_diabetes_risk_score.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
