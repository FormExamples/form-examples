-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "pregnancy_ultrasound_test_request_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "pregnancy_ultrasound_test_request_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
