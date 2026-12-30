-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION maintenance_iv_fluids_holliday_segar_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
