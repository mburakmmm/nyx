-- SQLite cannot DROP COLUMN portably; recreate without state.
CREATE TABLE ui_uploads_old (
    id TEXT PRIMARY KEY,
    owner TEXT NOT NULL,
    name TEXT NOT NULL,
    size INTEGER NOT NULL DEFAULT 0,
    path TEXT NOT NULL,
    stored_key TEXT NOT NULL DEFAULT '',
    created_ms INTEGER NOT NULL
);
INSERT INTO ui_uploads_old (id, owner, name, size, path, stored_key, created_ms)
SELECT id, owner, name, size, path, stored_key, created_ms FROM ui_uploads;
DROP TABLE ui_uploads;
ALTER TABLE ui_uploads_old RENAME TO ui_uploads;
CREATE INDEX IF NOT EXISTS ui_uploads_created ON ui_uploads (created_ms);
CREATE INDEX IF NOT EXISTS ui_uploads_owner ON ui_uploads (owner);
