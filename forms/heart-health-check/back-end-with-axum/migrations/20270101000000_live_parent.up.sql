-- A soft-deleted row still satisfies a foreign key, so records could be attached
-- to it. Refuse that, as for a row that does not exist. Added by
-- bin/axum-safe-writes.
CREATE OR REPLACE FUNCTION refuse_deleted_parent() RETURNS trigger LANGUAGE plpgsql AS $function$
DECLARE
    parent_id uuid;
    parent_deleted boolean;
BEGIN
    IF NEW.deleted_at IS NOT NULL THEN
        RETURN NEW;
    END IF;
    EXECUTE format('SELECT ($1).%I', TG_ARGV[1]) INTO parent_id USING NEW;
    IF parent_id IS NULL THEN
        RETURN NEW;
    END IF;
    -- The lock stops the parent being deleted while this row is written.
    EXECUTE format('SELECT deleted_at IS NOT NULL FROM %s WHERE id = $1 FOR SHARE', TG_ARGV[0])
        INTO parent_deleted USING parent_id;
    IF parent_deleted THEN
        RAISE EXCEPTION 'the referenced row of % has been deleted', TG_ARGV[0]
            USING ERRCODE = 'foreign_key_violation';
    END IF;
    RETURN NEW;
END
$function$;

DO $block$
DECLARE
    key record;
BEGIN
    FOR key IN
        SELECT c.conrelid::regclass AS child, c.confrelid::regclass AS parent, a.attname AS field
        FROM pg_constraint c
        JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
        WHERE c.contype = 'f'
          AND array_length(c.conkey, 1) = 1
          AND c.connamespace = current_schema()::regnamespace
          AND EXISTS (SELECT 1 FROM pg_attribute d WHERE d.attrelid = c.conrelid AND d.attname = 'deleted_at')
          AND EXISTS (SELECT 1 FROM pg_attribute d WHERE d.attrelid = c.confrelid AND d.attname = 'deleted_at')
    LOOP
        EXECUTE format(
            'CREATE OR REPLACE TRIGGER %I BEFORE INSERT OR UPDATE OF %I ON %s '
            'FOR EACH ROW EXECUTE FUNCTION refuse_deleted_parent(%L, %L)',
            left('live_parent_' || key.field, 63), key.field, key.child, key.parent, key.field
        );
    END LOOP;
END
$block$;
