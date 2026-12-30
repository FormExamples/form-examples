-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "newborn_and_infant_physical_examination_grades" DROP COLUMN "missing_items";
ALTER TABLE "newborn_and_infant_physical_examination_grades" DROP COLUMN "provisional";
