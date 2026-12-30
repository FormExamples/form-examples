-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION fib_4_index_for_liver_fibrosis.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
