-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION corrected_phenytoin_winter_tozer_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
