-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "dexa_bone_density_test_request_grades" DROP COLUMN "missing_items";
ALTER TABLE "dexa_bone_density_test_request_grades" DROP COLUMN "provisional";
