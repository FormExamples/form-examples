-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "body_mass_index_and_body_surface_area_calculator_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "body_mass_index_and_body_surface_area_calculator_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
