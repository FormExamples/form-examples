-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION friedewald_and_sampson_ldl_cholesterol_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
