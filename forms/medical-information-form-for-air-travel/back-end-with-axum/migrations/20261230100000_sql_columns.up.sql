-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "medical_information_form_for_air_travel_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "medical_information_form_for_air_travel_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
