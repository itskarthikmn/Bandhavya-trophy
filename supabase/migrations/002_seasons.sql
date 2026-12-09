-- 002: Seasons (2027 onwards), per-season uniqueness, payment details, locked tables.
-- Run AFTER 001_fix_schema.sql. Safe to run more than once.
-- Paste into Supabase -> SQL Editor -> Run. Everything runs in one transaction.

BEGIN;

-- 1. Seasons: one row per year, holding that year's settings (dates, venue,
--    fee, prizes, winners, links...). Exactly one season is "current".
CREATE TABLE IF NOT EXISTS seasons (
  year       INTEGER PRIMARY KEY,
  settings   JSONB NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS seasons_one_current ON seasons (is_current) WHERE is_current;

-- 2. Players: season + payment details. Phone/Aadhaar become unique per
--    season (they were unique forever, which would block 2026 players in 2027).
ALTER TABLE players ADD COLUMN IF NOT EXISTS season         INTEGER NOT NULL DEFAULT 2026;
ALTER TABLE players ADD COLUMN IF NOT EXISTS payment_method VARCHAR(20);
ALTER TABLE players ADD COLUMN IF NOT EXISTS amount_paid    INTEGER;
ALTER TABLE players ADD COLUMN IF NOT EXISTS paid_at        TIMESTAMPTZ;
ALTER TABLE players ALTER COLUMN player_code DROP NOT NULL;
ALTER TABLE players DROP CONSTRAINT IF EXISTS players_player_code_key;
ALTER TABLE players DROP CONSTRAINT IF EXISTS players_phone_key;
ALTER TABLE players DROP CONSTRAINT IF EXISTS players_aadhaar_key;
DROP INDEX IF EXISTS players_paid_code_unique;

UPDATE players SET payment_status = 'pending_payment' WHERE payment_status = 'pending';
UPDATE players SET player_code = NULL WHERE payment_status <> 'paid';
UPDATE players SET payment_method = CASE WHEN razorpay_payment_id LIKE 'pay\_%' THEN 'razorpay' ELSE 'upi' END
  WHERE payment_method IS NULL;
UPDATE players SET amount_paid = 100 WHERE season = 2026 AND payment_status = 'paid' AND amount_paid IS NULL;

CREATE INDEX IF NOT EXISTS players_season_idx ON players (season);

DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS players_season_code_unique
    ON players (season, player_code) WHERE payment_status = 'paid';
EXCEPTION WHEN unique_violation THEN
  RAISE NOTICE 'Duplicate paid player codes exist; fix them in the admin panel and re-run this file.';
END $$;

DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS players_season_phone_unique
    ON players (season, phone) WHERE payment_status NOT IN ('rejected', 'failed') AND phone <> '';
EXCEPTION WHEN unique_violation THEN
  RAISE NOTICE 'Some active registrations share a phone number; the server still blocks new duplicates.';
END $$;

DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS players_season_aadhaar_unique
    ON players (season, aadhaar) WHERE payment_status NOT IN ('rejected', 'failed') AND aadhaar <> '';
EXCEPTION WHEN unique_violation THEN
  RAISE NOTICE 'Some active registrations share an Aadhaar number; the server still blocks new duplicates.';
END $$;

-- 3. Owners: season + a real logo column (2026 stored "photo||logo" in photo_url).
ALTER TABLE owners ADD COLUMN IF NOT EXISTS season   INTEGER NOT NULL DEFAULT 2026;
ALTER TABLE owners ADD COLUMN IF NOT EXISTS logo_url TEXT;
UPDATE owners
   SET logo_url  = COALESCE(logo_url, NULLIF(split_part(photo_url, '||', 2), '')),
       photo_url = split_part(photo_url, '||', 1)
 WHERE photo_url LIKE '%||%';

-- 4. Teams and matches: keyed by season.
ALTER TABLE teams_rosters ADD COLUMN IF NOT EXISTS season INTEGER NOT NULL DEFAULT 2026;
ALTER TABLE teams_rosters DROP CONSTRAINT IF EXISTS teams_rosters_pkey;
ALTER TABLE teams_rosters ADD PRIMARY KEY (season, name);

ALTER TABLE match_schedules ADD COLUMN IF NOT EXISTS season INTEGER NOT NULL DEFAULT 2026;
ALTER TABLE match_schedules DROP CONSTRAINT IF EXISTS match_schedules_pkey;
ALTER TABLE match_schedules ADD PRIMARY KEY (season, match_number);
ALTER TABLE match_schedules ALTER COLUMN status SET DEFAULT 'Upcoming';

-- 5. Keep the 2026 edition as history: settings, all 22 results, team rosters.
INSERT INTO seasons (year, settings, is_current)
VALUES (2026, '{"name_en":"Bandhavya Trophy","name_kn":"ಬಾಂಧವ್ಯ ಟ್ರೋಫಿ","edition_en":"1st Year · Season 1","organiser_en":"MCC Juniors, Managondanahalli","organiser_kn":"ಎಂಸಿಸಿ ಜೂನಿಯರ್ಸ್ ಮನಗೊಂಡನಹಳ್ಳಿ","tagline_kn":"ಒಂದೇ ಆಟ • ಒಂದೇ ತಂಡ • ಒಂದೇ ಗುರಿ • ಒಂದೇ ಬಾಂಧವ್ಯ","start_date":"2026-08-08","end_date":"2026-08-09","venue":"Chapparadakallu Ground, Devanahalli","format":"4-over Wilson ball tournament","logo_url":"https://qadbgofbmiimxqsjlesm.supabase.co/storage/v1/object/public/player-photos/owner_278c0cd3-c63a-4d8a-9e21-b540d2c179f2.jpeg","registration_open":false,"entry_fee":100,"max_players":120,"team_count":12,"squad_size":10,"payment_mode":"auto","upi_id":"8088810027@axl","upi_payee_name":"MCC Juniors","prize_pool":"₹75,000","prizes":[{"label":"Winners","amount":"₹50,000 + Trophy"},{"label":"Runners-up","amount":"₹25,000 + Trophy"},{"label":"Third place","amount":"Trophy"}],"winners":{"champion":"Royal Mirage","runner_up":"MNS Kings","third":"Koira Challengers"},"instagram_url":"https://www.instagram.com/_mcc_cricketers","instagram_handle":"@_mcc_cricketers","scoring_partner":"CricHeroes","scoring_url":"https://chshare.link/tournament/h6NfGc","stream_partner":"Cricline Sports","streams":[{"label":"Day 1 live stream","url":"https://www.youtube.com/live/pftSZeBuouA"},{"label":"Day 2 live stream","url":"https://www.youtube.com/live/IFMOcuJJOiE"}],"notice":"Each player may register only once per season with a unique phone number and Aadhaar. Duplicate or false payment entries will be rejected."}'::jsonb, NOT EXISTS (SELECT 1 FROM seasons WHERE is_current))
ON CONFLICT (year) DO NOTHING;

INSERT INTO match_schedules (season, match_number, day, date, stage, stage_name_en, stage_name_kn, time_slot, team1, team2, team1_score, team1_overs, team2_score, team2_overs, result_summary, status, highlight, match_type, winner)
VALUES
  (2026, 1, 'day1', '08-Aug-26', 'league1', 'League Stage 1', 'ಲೀಗ್ ಹಂತ ೧', '08:30 AM', 'Sri Bheemeshwara Cricketers', 'MNS Kings', '53/4', '(4.0)', '57/2', '(4.0)', 'MNS Kings won by 8 wickets', 'Completed', FALSE, NULL, 'MNS Kings'),
  (2026, 2, 'day1', '08-Aug-26', 'league1', 'League Stage 1', 'ಲೀಗ್ ಹಂತ ೧', '09:15 AM', 'MCC Legends', 'Koira Challengers', '37/3', '(4.0)', '38/2', '(3.0)', 'Koira Challengers won by 7 wickets', 'Completed', FALSE, NULL, 'Koira Challengers'),
  (2026, 3, 'day1', '08-Aug-26', 'league1', 'League Stage 1', 'ಲೀಗ್ ಹಂತ ೧', '10:00 AM', 'NDC', 'Jyothipura Warriors', '32/4', '(4.0)', '29/5', '(4.0)', 'NDC won by 5 wickets', 'Completed', FALSE, NULL, 'NDC'),
  (2026, 4, 'day1', '08-Aug-26', 'league1', 'League Stage 1', 'ಲೀಗ್ ಹಂತ ೧', '10:45 AM', 'Sri Vinayaka Geleyara Balaga', 'Royal Mirage', '52/4', '(4.0)', '57/0', '(3.2)', 'Royal Mirage won by 9 wickets', 'Completed', FALSE, NULL, 'Royal Mirage'),
  (2026, 5, 'day1', '08-Aug-26', 'league1', 'League Stage 1', 'ಲೀಗ್ ಹಂತ ೧', '11:30 AM', 'Classic Royals MCC', 'Konda Boys', '23/0', '(1.1)', '21/4', '(4.0)', 'Classic Royals MCC won by 9 wickets', 'Completed', FALSE, NULL, 'Classic Royals MCC'),
  (2026, 6, 'day1', '08-Aug-26', 'league1', 'League Stage 1', 'ಲೀಗ್ ಹಂತ ೧', '12:15 PM', 'Vishnudada', 'P Square Titans', '81/0', '(4.0)', '46/1', '(4.0)', 'Vishnudada won by 35 runs', 'Completed', FALSE, NULL, 'Vishnudada'),
  (2026, 7, 'day1', '08-Aug-26', 'league2', 'League Stage 2', 'ಲೀಗ್ ಹಂತ ೨', '01:30 PM', 'Sri Bheemeshwara Cricketers', 'MCC Legends', '48/4', '(4.0)', '33/5', '(4.0)', 'Sri Bheemeshwara Cricketers won by 15 runs', 'Completed', FALSE, NULL, 'Sri Bheemeshwara Cricketers'),
  (2026, 8, 'day1', '08-Aug-26', 'league2', 'League Stage 2', 'ಲೀಗ್ ಹಂತ ೨', '02:15 PM', 'MNS Kings', 'Koira Challengers', '55/2', '(4.0)', '30/6', '(4.0)', 'MNS Kings won by 25 runs', 'Completed', FALSE, NULL, 'MNS Kings'),
  (2026, 9, 'day1', '08-Aug-26', 'league2', 'League Stage 2', 'ಲೀಗ್ ಹಂತ ೨', '03:00 PM', 'Sri Vinayaka Geleyara Balaga', 'Jyothipura Warriors', '29/7', '(4.0)', '30/0', '(2.1)', 'Jyothipura Warriors won by 9 wickets', 'Completed', FALSE, NULL, 'Jyothipura Warriors'),
  (2026, 10, 'day1', '08-Aug-26', 'league2', 'League Stage 2', 'ಲೀಗ್ ಹಂತ ೨', '03:45 PM', 'Namma Dosti Cricketers', 'Royal Mirage', '23/5', '(4.0)', '25/0', '(0.3)', 'Royal Mirage won by 9 wickets', 'Completed', FALSE, NULL, 'Royal Mirage'),
  (2026, 11, 'day1', '08-Aug-26', 'league2', 'League Stage 2', 'ಲೀಗ್ ಹಂತ ೨', '04:30 PM', 'Konda Boys', 'P Square Titans', '35/5', '(4.0)', '36/3', '(3.2)', 'P Square Titans won by 6 wickets', 'Completed', FALSE, NULL, 'P Square Titans'),
  (2026, 12, 'day1', '08-Aug-26', 'league2', 'League Stage 2', 'ಲೀಗ್ ಹಂತ ೨', '05:15 PM', 'Vishnudada', 'Classic Royals MCC', '60/4', '(4.0)', '53/1', '(4.0)', 'Vishnudada won by 7 runs', 'Completed', FALSE, NULL, 'Vishnudada'),
  (2026, 13, 'day2', '09-Aug-26', 'league3', 'League Stage 3', 'ಲೀಗ್ ಹಂತ ೩', '08:30 AM', 'Sri Bheemeshwara Cricketers', 'Koira Challengers', '61/1', '(4.0)', '62/0', '(2.4)', 'Koira Challengers won by 9 wickets', 'Completed', FALSE, NULL, 'Koira Challengers'),
  (2026, 14, 'day2', '09-Aug-26', 'league3', 'League Stage 3', 'ಲೀಗ್ ಹಂತ ೩', '09:15 AM', 'Royal Mirage', 'Jyothipura Warriors', '73/0', '(4.0)', '43/3', '(4.0)', 'Royal Mirage won by 30 runs', 'Completed', FALSE, NULL, 'Royal Mirage'),
  (2026, 15, 'day2', '09-Aug-26', 'league3', 'League Stage 3', 'ಲೀಗ್ ಹಂತ ೩', '10:00 AM', 'Sri Vinayaka Geleyara Balaga', 'Namma Dosti Cricketers', '17/5', '(4.0)', '18/3', '(3.2)', 'Namma Dosti Cricketers won by 6 wickets', 'Completed', FALSE, NULL, 'Namma Dosti Cricketers'),
  (2026, 16, 'day2', '09-Aug-26', 'league3', 'League Stage 3', 'ಲೀಗ್ ಹಂತ ೩', '10:45 AM', 'Classic Royals MCC', 'P Square Titans', '58/3', '(4.0)', '49/2', '(4.0)', 'Classic Royals MCC won by 9 runs', 'Completed', FALSE, NULL, 'Classic Royals MCC'),
  (2026, 17, 'day2', '09-Aug-26', 'playoffs', 'Super Knockout', 'ಸೂಪರ್ ನಾಕೌಟ್', '11:30 AM', 'Vishnudada', 'MNS Kings', '32/5', '(4.0)', '34/1', '(3.0)', 'MNS Kings won by 9 wickets', 'Completed', FALSE, NULL, 'MNS Kings'),
  (2026, 18, 'day2', '09-Aug-26', 'playoffs', 'Super Knockout', 'ಸೂಪರ್ ನಾಕೌಟ್', '12:15 PM', 'Koira Challengers', 'Classic Royals MCC', '54/1', '(4.0)', '34/4', '(4.0)', 'Koira Challengers won by 20 runs', 'Completed', FALSE, NULL, 'Koira Challengers'),
  (2026, 19, 'day2', '09-Aug-26', 'playoffs', 'Super Knockout', 'ಸೂಪರ್ ನಾಕೌಟ್', '01:00 PM', 'Namma Dosti Cricketers', 'Royal Mirage', '18/9', '(3.5)', '20/0', '(0.4)', 'Royal Mirage won by 9 wickets', 'Completed', FALSE, NULL, 'Royal Mirage'),
  (2026, 20, 'day2', '09-Aug-26', 'playoffs', 'Qualifier 1', 'ಕ್ವಾಲಿಫೈಯರ್ ೧', '02:00 PM', 'Koira Challengers', 'MNS Kings', '33/5', '(4.0)', '34/0', '(2.5)', 'MNS Kings won by 10 wickets', 'Completed', FALSE, 'qualifier1', 'MNS Kings'),
  (2026, 21, 'day2', '09-Aug-26', 'playoffs', 'Qualifier 2', 'ಕ್ವಾಲಿಫೈಯರ್ ೨', '03:15 PM', 'Koira Challengers', 'Royal Mirage', '50/3', '(4.0)', '52/3', '(3.0)', 'Royal Mirage won by 6 wickets', 'Completed', FALSE, 'qualifier2', 'Royal Mirage'),
  (2026, 22, 'day2', '09-Aug-26', 'playoffs', 'Finals', 'ಮಹಾ ಫೈನಲ್ಸ್ - 🏆 ಬಿರುದಿನ ಸಮರ', '04:30 PM', 'MNS Kings', 'Royal Mirage', '28/4', '(4.0)', '31/0', '(0.4)', 'Royal Mirage won by 9 wickets', 'Completed', TRUE, 'finals', 'Royal Mirage')
ON CONFLICT (season, match_number) DO UPDATE SET
  team1_score = COALESCE(match_schedules.team1_score, EXCLUDED.team1_score),
  team1_overs = COALESCE(match_schedules.team1_overs, EXCLUDED.team1_overs),
  team2_score = COALESCE(match_schedules.team2_score, EXCLUDED.team2_score),
  team2_overs = COALESCE(match_schedules.team2_overs, EXCLUDED.team2_overs),
  result_summary = COALESCE(match_schedules.result_summary, EXCLUDED.result_summary),
  winner = COALESCE(match_schedules.winner, EXCLUDED.winner),
  status = 'Completed';

INSERT INTO teams_rosters (season, name, roster, owner_not_playing)
VALUES
  (2026, 'P Square Titans', '[14,2,98,78,9,31,90,44,25,0]'::jsonb, FALSE),
  (2026, 'ಶ್ರೀ ಭೀಮೇಶ್ವರ ಕ್ರಿಕೆಟರ್ಸ್', '[7,72,102,4,10,71,45,97,42,0]'::jsonb, FALSE),
  (2026, 'ಕೊಂಡ boys', '[106,3,95,38,111,109,56,40,84,0]'::jsonb, FALSE),
  (2026, 'Jyothipura Warriors', '[32,65,81,69,112,92,55,36,108,0]'::jsonb, FALSE),
  (2026, 'NDC', '[23,21,49,19,107,26,93,22,33,0]'::jsonb, FALSE),
  (2026, 'Royal Mirage', '[8,46,39,6,53,103,54,101,91,0]'::jsonb, FALSE),
  (2026, 'ವಿಷ್ಣುದಾದ', '[29,68,70,15,48,28,24,64,17,0]'::jsonb, FALSE),
  (2026, 'ಶ್ರೀ ವಿನಾಯಕ ಗೆಳೆಯರ ಬಳಗ', '[89,76,51,104,62,13,105,52,11,0]'::jsonb, FALSE),
  (2026, 'Koira Challengers', '[100,12,63,77,75,30,57,5,66,0]'::jsonb, FALSE),
  (2026, 'MCC legends', '[1,86,88,74,94,16,73,113,50,0]'::jsonb, FALSE),
  (2026, 'Classic Royals MCC', '[20,18,79,85,80,58,67,110,0,0]'::jsonb, FALSE),
  (2026, 'MNS Kings', '[47,96,61,34,59,27,35,37,60,82]'::jsonb, TRUE)
ON CONFLICT (season, name) DO NOTHING;

-- 5b. Two 2026 players have the role spelled "All-Rounder"; use the standard name.
UPDATE players SET role = 'Allrounder' WHERE role = 'All-Rounder';

-- 6. Lock the tables. The website's server uses the service key (which
--    bypasses RLS); with RLS on and no policies, nobody can read Aadhaar or
--    phone numbers directly through Supabase's public API.
ALTER TABLE seasons         ENABLE ROW LEVEL SECURITY;
ALTER TABLE players         ENABLE ROW LEVEL SECURITY;
ALTER TABLE owners          ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams_rosters   ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_schedules ENABLE ROW LEVEL SECURITY;

COMMIT;
