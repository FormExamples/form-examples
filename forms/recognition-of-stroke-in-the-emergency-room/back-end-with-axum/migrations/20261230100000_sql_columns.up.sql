-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "recognition_of_stroke_in_the_emergency_room_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "recognition_of_stroke_in_the_emergency_room_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
