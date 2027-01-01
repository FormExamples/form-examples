-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "us_vaers_reports" ADD COLUMN "reportable_table_event" varchar DEFAULT '' NOT NULL;
ALTER TABLE "us_vaers_reports" ADD CONSTRAINT "us_vaers_reports_reportable_table_event_check" CHECK (reportable_table_event IN ('yes', 'no', '')) NOT VALID;
ALTER TABLE "us_vaers_reports" ADD CONSTRAINT "us_vaers_reports_reportable_table_event_length" CHECK (char_length("reportable_table_event") <= 5) NOT VALID;
