-- V2: Add password_hash column to profiles for DB-backed authentication.
-- Previously passwords were stored in an in-memory map and lost on restart.
-- Now BCrypt hashes are persisted in the profiles table.

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);
