-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "medical_renal_living_donor_request_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "medical_renal_living_donor_request_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
