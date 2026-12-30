-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "newborn_blood_spot_screening_grades" DROP COLUMN "missing_items";
ALTER TABLE "newborn_blood_spot_screening_grades" DROP COLUMN "provisional";
