-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION nhs_vte_risk_assessment.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
