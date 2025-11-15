-- Migration 006: Users table
-- Simplified user accounts (no Supabase Auth for now)

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super-admin', 'restaurant-owner', 'staff')),
  restaurant_id UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_restaurant ON users(restaurant_id);
CREATE INDEX idx_users_role ON users(role);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE users IS 'User accounts for restaurant owners and staff';
COMMENT ON COLUMN users.role IS 'User role: super-admin, restaurant-owner, or staff';
COMMENT ON COLUMN users.restaurant_id IS 'Associated restaurant (for restaurant-owner and staff roles)';

