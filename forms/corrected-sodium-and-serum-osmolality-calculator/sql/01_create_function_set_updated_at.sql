-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION corrected_sodium_and_serum_osmolality_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
