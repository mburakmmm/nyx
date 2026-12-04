-- Idempotency fence + lease. Upload commit zamani. Mevcut satirlari silmez.
ALTER TABLE ui_idem ADD COLUMN fence TEXT NOT NULL DEFAULT '';
ALTER TABLE ui_idem ADD COLUMN lease_ms INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ui_uploads ADD COLUMN commit_ms INTEGER NOT NULL DEFAULT 0;
