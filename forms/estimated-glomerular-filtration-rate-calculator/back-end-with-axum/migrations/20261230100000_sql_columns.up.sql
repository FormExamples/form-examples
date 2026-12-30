-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "estimated_glomerular_filtration_rate_calculator_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "estimated_glomerular_filtration_rate_calculator_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
