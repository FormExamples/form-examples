-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "medical_renal_living_donor_request_grades" DROP COLUMN "missing_items";
ALTER TABLE "medical_renal_living_donor_request_grades" DROP COLUMN "provisional";
