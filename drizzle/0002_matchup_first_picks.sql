CREATE TABLE IF NOT EXISTS matchup_first_picks (
  matchup TEXT NOT NULL,
  token TEXT NOT NULL,
  correct INTEGER NOT NULL CONSTRAINT matchup_first_correct CHECK (correct IN (0, 1)),
  PRIMARY KEY (matchup, token)
) WITHOUT ROWID;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS matchup_totals (
  matchup TEXT PRIMARY KEY NOT NULL,
  responses INTEGER NOT NULL,
  correct INTEGER NOT NULL
) WITHOUT ROWID;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS matchup_first_pick_total
AFTER INSERT ON matchup_first_picks
BEGIN
  INSERT INTO matchup_totals (matchup, responses, correct)
  VALUES (NEW.matchup, 1, NEW.correct)
  ON CONFLICT (matchup) DO UPDATE SET
    responses = responses + 1,
    correct = correct + excluded.correct;
END;
