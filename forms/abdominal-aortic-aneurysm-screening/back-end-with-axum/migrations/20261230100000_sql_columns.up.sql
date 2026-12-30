-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "abdominal_aortic_aneurysm_screening_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "abdominal_aortic_aneurysm_screening_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
