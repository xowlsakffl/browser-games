CREATE TABLE IF NOT EXISTS auction_progress (
  browser_id TEXT PRIMARY KEY NOT NULL,
  milestone INTEGER NOT NULL CONSTRAINT auction_progress_milestone CHECK (milestone IN (1, 5, 10))
) WITHOUT ROWID;
--> statement-breakpoint
CREATE VIEW IF NOT EXISTS auction_retention AS
SELECT
  COUNT(*) AS first_round,
  COUNT(*) FILTER (WHERE milestone >= 5) AS fifth_round,
  COUNT(*) FILTER (WHERE milestone = 10) AS tenth_round,
  ROUND(100.0 * COUNT(*) FILTER (WHERE milestone >= 5) / NULLIF(COUNT(*), 0), 1) AS fifth_pct,
  ROUND(100.0 * COUNT(*) FILTER (WHERE milestone = 10) / NULLIF(COUNT(*), 0), 1) AS tenth_pct
FROM auction_progress;
