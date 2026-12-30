-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "zarit_burden_interview_grades" DROP COLUMN "missing_items";
ALTER TABLE "zarit_burden_interview_grades" DROP COLUMN "provisional";
