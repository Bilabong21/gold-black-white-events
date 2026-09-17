-- Full schema for BRCSA application
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Roles
CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT
);

-- Users
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role_id INT REFERENCES roles(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  logo_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Branches
CREATE TABLE IF NOT EXISTS branches (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  city VARCHAR(255),
  province VARCHAR(100),
  address TEXT,
  nearest_landmark TEXT,
  logo_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Church groups (communities / churches)
CREATE TABLE IF NOT EXISTS church_groups (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  full_name VARCHAR(512),
  description TEXT,
  provinces TEXT[],
  established VARCHAR(50),
  contact_email VARCHAR(255),
  branch_id INT REFERENCES branches(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Committee members
CREATE TABLE IF NOT EXISTS committee_members (
  id SERIAL PRIMARY KEY,
  group_id INT REFERENCES church_groups(id),
  name VARCHAR(255) NOT NULL,
  full_name VARCHAR(512),
  position VARCHAR(255),
  branch VARCHAR(255),
  email VARCHAR(255),
  picture_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Events
CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  group_id INT REFERENCES church_groups(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  event_date TIMESTAMP NOT NULL,
  event_time VARCHAR(32),
  location TEXT,
  flyer_url TEXT,
  contact_person VARCHAR(255),
  contact_email VARCHAR(255),
  contact_phone VARCHAR(50),
  branch_name VARCHAR(255),
  branch_logo_url TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Complaints
CREATE TABLE IF NOT EXISTS complaints (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  subject VARCHAR(255) NOT NULL,
  category VARCHAR(255),
  message TEXT,
  status VARCHAR(50) DEFAULT 'open',
  branch_id INT REFERENCES branches(id),
  group_id INT REFERENCES church_groups(id),
  user_id INT REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Secretary requests
CREATE TABLE IF NOT EXISTS secretary_requests (
  id SERIAL PRIMARY KEY,
  group_id INT REFERENCES church_groups(id),
  name VARCHAR(255),
  position VARCHAR(255),
  email VARCHAR(255),
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Support installations created before branch logos were introduced.
ALTER TABLE branches ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS branch_name VARCHAR(255);
ALTER TABLE events ADD COLUMN IF NOT EXISTS branch_logo_url TEXT;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);
CREATE INDEX IF NOT EXISTS idx_church_groups_branch ON church_groups(branch_id);
