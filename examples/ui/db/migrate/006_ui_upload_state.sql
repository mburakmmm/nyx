-- Non-destructive: upload commit CAS + pending lease metadata.
ALTER TABLE ui_uploads ADD COLUMN state TEXT NOT NULL DEFAULT 'open';
