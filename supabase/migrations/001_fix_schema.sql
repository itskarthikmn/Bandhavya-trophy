-- 001: Fix schema problems found in the 2026 tournament build.
-- Safe to run more than once. Paste into Supabase -> SQL Editor -> Run.

-- 1. match_schedules was missing the score/result columns the server writes,
--    so every schedule save to Supabase failed silently.
ALTER TABLE match_schedules ADD COLUMN IF NOT EXISTS team1_score    VARCHAR(20);
ALTER TABLE match_schedules ADD COLUMN IF NOT EXISTS team1_overs    VARCHAR(20);
ALTER TABLE match_schedules ADD COLUMN IF NOT EXISTS team2_score    VARCHAR(20);
ALTER TABLE match_schedules ADD COLUMN IF NOT EXISTS team2_overs    VARCHAR(20);
ALTER TABLE match_schedules ADD COLUMN IF NOT EXISTS result_summary TEXT;
ALTER TABLE match_schedules ADD COLUMN IF NOT EXISTS status         VARCHAR(20) DEFAULT 'Upcoming';

-- 2. player_code was NOT NULL UNIQUE, but every unapproved player was given the
--    same "PENDING" value, so a second pending registration failed.
--    Codes are now NULL until approval and only unique among paid players.
ALTER TABLE players ALTER COLUMN player_code DROP NOT NULL;
ALTER TABLE players DROP CONSTRAINT IF EXISTS players_player_code_key;
UPDATE players SET player_code = NULL
  WHERE player_code IN ('PENDING', 'REJECTED', 'TBD', '') AND payment_status <> 'paid';

DO $$
BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS players_paid_code_unique
    ON players (player_code) WHERE payment_status = 'paid';
EXCEPTION WHEN unique_violation THEN
  RAISE NOTICE 'Two paid players share a player_code. Fix them, then re-run this file: %',
    (SELECT string_agg(player_code, ', ') FROM (
       SELECT player_code FROM players WHERE payment_status = 'paid'
       GROUP BY player_code HAVING count(*) > 1) d);
END $$;
