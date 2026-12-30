-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION iv_infusion_drip_rate_and_mcg_kg_min_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
