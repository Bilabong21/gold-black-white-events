# Database

This folder contains the PostgreSQL database structure for the BRCSA platform.

## Structure
- schema/: table creation scripts and constraints
- migrations/: versioned SQL migration files
- seed/: seed data for roles, users, and sample content
- backups/: database backup snapshots
- diagrams/: ERD files

## Notes
- Use PostgreSQL-compatible SQL syntax.
- Keep migrations versioned and idempotent where possible.
