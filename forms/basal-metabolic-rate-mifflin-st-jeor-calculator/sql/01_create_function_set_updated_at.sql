-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION basal_metabolic_rate_mifflin_st_jeor_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
