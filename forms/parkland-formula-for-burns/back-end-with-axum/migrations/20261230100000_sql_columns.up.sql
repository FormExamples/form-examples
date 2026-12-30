-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "parkland_formula_for_burns_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "parkland_formula_for_burns_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
