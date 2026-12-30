CREATE TABLE IF NOT EXISTS "audit_logs" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "occurred_at" timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "request_id" varchar(128) NOT NULL DEFAULT '',
    "actor_subject" varchar(255) NOT NULL,
    "actor_role" varchar(64) NOT NULL,
    "http_method" varchar(16) NOT NULL,
    "route_path" varchar(512) NOT NULL,
    "resource_type" varchar(128) NOT NULL DEFAULT '',
    "resource_id" uuid NULL,
    "status_code" integer NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx-audit_logs-occurred_at" ON "audit_logs" ("occurred_at" DESC);
CREATE INDEX IF NOT EXISTS "idx-audit_logs-actor_subject" ON "audit_logs" ("actor_subject");
