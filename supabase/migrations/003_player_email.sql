-- 003: Player email, for the registration confirmation email.
-- Run AFTER 002_seasons.sql. Safe to run more than once.
-- Paste into Supabase -> SQL Editor -> Run.
-- Until this runs the site still works; registrations just don't store the email,
-- and Admin -> Overview -> System check says so.

ALTER TABLE players ADD COLUMN IF NOT EXISTS email VARCHAR(120);
