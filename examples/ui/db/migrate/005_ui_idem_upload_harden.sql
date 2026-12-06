-- Mevcut satirlari silmez. 004 semasina sutun ekler.
ALTER TABLE ui_idem ADD COLUMN state TEXT NOT NULL DEFAULT 'completed';
ALTER TABLE ui_idem ADD COLUMN payload_hash TEXT NOT NULL DEFAULT '';
ALTER TABLE ui_idem ADD COLUMN created_ms INTEGER NOT NULL DEFAULT 0;

ALTER TABLE ui_uploads ADD COLUMN stored_key TEXT NOT NULL DEFAULT '';
ALTER TABLE ui_uploads ADD COLUMN created_ms INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS ui_idem_created ON ui_idem (created_ms);
CREATE INDEX IF NOT EXISTS ui_uploads_created ON ui_uploads (created_ms);
CREATE INDEX IF NOT EXISTS ui_uploads_owner ON ui_uploads (owner);
