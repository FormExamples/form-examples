-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION mean_arterial_pressure_and_pulse_pressure_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
