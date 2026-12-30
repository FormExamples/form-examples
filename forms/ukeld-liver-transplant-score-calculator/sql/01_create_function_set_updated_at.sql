-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION ukeld_liver_transplant_score_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
