-- Set by the scraper import. import -update only refreshes rows that were
-- imported and haven't been edited since (updated_at still equals imported_at).
ALTER TABLE problems ADD COLUMN imported_at TIMESTAMPTZ;
