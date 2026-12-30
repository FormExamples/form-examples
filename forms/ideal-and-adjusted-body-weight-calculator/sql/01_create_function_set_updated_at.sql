-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION ideal_and_adjusted_body_weight_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
