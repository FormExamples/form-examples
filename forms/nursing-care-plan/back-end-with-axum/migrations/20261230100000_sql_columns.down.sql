-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "nursing_care_plan_grades" DROP COLUMN "missing_items";
ALTER TABLE "nursing_care_plan_grades" DROP COLUMN "provisional";
