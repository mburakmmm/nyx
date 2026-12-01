DROP TABLE IF EXISTS ui_uploads;
DROP TABLE IF EXISTS ui_idem;

CREATE TABLE IF NOT EXISTS ui_idem (
    owner TEXT NOT NULL,
    op TEXT NOT NULL,
    key TEXT NOT NULL,
    status INTEGER NOT NULL,
    body TEXT NOT NULL,
    PRIMARY KEY (owner, op, key)
);

CREATE TABLE IF NOT EXISTS ui_uploads (
    id TEXT PRIMARY KEY,
    owner TEXT NOT NULL,
    name TEXT NOT NULL,
    size INTEGER NOT NULL DEFAULT 0,
    path TEXT NOT NULL
);
