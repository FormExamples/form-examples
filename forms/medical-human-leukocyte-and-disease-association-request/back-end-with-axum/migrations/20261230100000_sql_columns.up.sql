-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "medical_human_leukocyte_and_disease_association_request_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "medical_human_leukocyte_and_disease_association_request_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
