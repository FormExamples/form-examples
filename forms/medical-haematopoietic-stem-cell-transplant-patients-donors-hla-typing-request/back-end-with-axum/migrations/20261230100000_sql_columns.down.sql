-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "hsct_hla_typing_request_grades" DROP COLUMN "missing_items";
ALTER TABLE "hsct_hla_typing_request_grades" DROP COLUMN "provisional";
