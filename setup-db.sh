#!/bin/bash
# BRCSA Database Setup Script
# Run this once to create the brcsa database and user on your local PostgreSQL.
#
# Usage:  bash setup-db.sh
#
# It will ask for your sudo password once.

set -e

echo "=== BRCSA Database Setup ==="

# Check PostgreSQL is running
if ! ss -tlnp | grep -q ':5432'; then
  echo "ERROR: PostgreSQL is not running on port 5432."
  echo "Start it with: sudo systemctl start postgresql"
  exit 1
fi

echo "PostgreSQL is running on port 5432."

# Run SQL as postgres superuser
sudo -u postgres psql <<'SQL'
-- Create user (ignore error if already exists)
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'brcsa') THEN
    CREATE USER brcsa WITH PASSWORD 'brcsa';
    RAISE NOTICE 'User brcsa created.';
  ELSE
    RAISE NOTICE 'User brcsa already exists — skipped.';
  END IF;
END
$$;

-- Create database (ignore error if already exists)
SELECT 'CREATE DATABASE brcsa OWNER brcsa'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'brcsa')\gexec

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE brcsa TO brcsa;

\echo 'Database setup complete.'
SQL

echo ""
echo "=== Done! ==="
echo "Database: brcsa"
echo "User:     brcsa"
echo "Password: brcsa"
echo "Port:     5432"
echo ""
echo "You can now start the backend with:"
echo "  cd backend && mvn spring-boot:run"
