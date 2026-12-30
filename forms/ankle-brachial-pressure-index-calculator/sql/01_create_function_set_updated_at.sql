-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION ankle_brachial_pressure_index_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
