-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION maddrey_discriminant_function_for_alcoholic_hepatitis.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
