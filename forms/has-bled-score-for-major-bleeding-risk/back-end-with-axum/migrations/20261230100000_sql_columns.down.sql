-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "has_bled_score_for_major_bleeding_risk_grades" DROP COLUMN "missing_items";
ALTER TABLE "has_bled_score_for_major_bleeding_risk_grades" DROP COLUMN "provisional";
