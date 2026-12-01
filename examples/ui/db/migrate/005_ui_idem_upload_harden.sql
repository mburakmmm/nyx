-- Idempotency: pending/completed, payload hash, TTL stamp
DROP TABLE IF EXISTS ui_idem;
CREATE TABLE ui_idem (
    owner TEXT NOT NULL,
    op TEXT NOT NULL,
    key TEXT NOT NULL,
    state TEXT NOT NULL,
    status INTEGER NOT NULL DEFAULT 0,
    body TEXT NOT NULL DEFAULT '',
    payload_hash TEXT NOT NULL,
    created_ms INTEGER NOT NULL,
    PRIMARY KEY (owner, op, key)
);

-- Uploads: UUID id, expected offset (= size), created_ms, storage key
DROP TABLE IF EXISTS ui_uploads;
CREATE TABLE ui_uploads (
    id TEXT PRIMARY KEY,
    owner TEXT NOT NULL,
    name TEXT NOT NULL,
    size INTEGER NOT NULL DEFAULT 0,
    path TEXT NOT NULL,
    stored_key TEXT NOT NULL DEFAULT '',
    created_ms INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS ui_idem_created ON ui_idem (created_ms);
CREATE INDEX IF NOT EXISTS ui_uploads_created ON ui_uploads (created_ms);
CREATE INDEX IF NOT EXISTS ui_uploads_owner ON ui_uploads (owner);
