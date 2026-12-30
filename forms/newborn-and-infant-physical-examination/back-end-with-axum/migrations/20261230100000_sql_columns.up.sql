-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "newborn_and_infant_physical_examination_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "newborn_and_infant_physical_examination_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
