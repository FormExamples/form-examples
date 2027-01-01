-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "us_vaers_reports" DROP CONSTRAINT IF EXISTS "us_vaers_reports_reportable_table_event_length";
ALTER TABLE "us_vaers_reports" DROP CONSTRAINT IF EXISTS "us_vaers_reports_reportable_table_event_check";
ALTER TABLE "us_vaers_reports" DROP COLUMN "reportable_table_event";
