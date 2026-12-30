-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION carboplatin_calvert_dosing_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
