-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION mascc_febrile_neutropenia_risk_index.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
