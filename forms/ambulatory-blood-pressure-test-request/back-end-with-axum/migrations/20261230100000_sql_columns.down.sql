-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "ambulatory_blood_pressure_test_request_grades" DROP COLUMN "missing_items";
ALTER TABLE "ambulatory_blood_pressure_test_request_grades" DROP COLUMN "provisional";
