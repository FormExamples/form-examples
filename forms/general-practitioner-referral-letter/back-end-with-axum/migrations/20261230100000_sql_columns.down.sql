-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "general_practitioner_referral_letter_grades" DROP COLUMN "missing_items";
ALTER TABLE "general_practitioner_referral_letter_grades" DROP COLUMN "provisional";
