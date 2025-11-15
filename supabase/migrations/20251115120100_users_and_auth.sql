-- Migration 002: Users table and authentication setup
-- Creates users table linked to auth.users with proper RLS

-- Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super-admin', 'store-brand-admin', 'location-manager')),
  store_brand_id UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_store_brand ON users(store_brand_id);
CREATE INDEX idx_users_role ON users(role);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE users IS 'User profiles linked to Supabase Auth';
COMMENT ON COLUMN users.role IS 'User role: super-admin, store-brand-admin, or location-manager';
COMMENT ON COLUMN users.store_brand_id IS 'Associated store brand (for store-brand-admin and location-manager roles)';

-- ============================================================================
-- AUTHENTICATION SETUP
-- ============================================================================

-- Helper function to check if current user is super admin
-- Uses SECURITY DEFINER to bypass RLS and avoid infinite recursion
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
LANGUAGE SQL
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND role = 'super-admin'
  );
$$;

GRANT EXECUTE ON FUNCTION is_super_admin() TO authenticated, service_role, anon;

COMMENT ON FUNCTION is_super_admin() IS 'Check if current user is a super admin (bypasses RLS to avoid recursion)';

-- Helper function to get current user's store_brand_id
-- Uses SECURITY DEFINER to bypass RLS
CREATE OR REPLACE FUNCTION current_user_store_brand_id()
RETURNS UUID
SECURITY DEFINER
SET search_path = public
LANGUAGE SQL
STABLE
AS $$
  SELECT store_brand_id FROM users WHERE id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION current_user_store_brand_id() TO authenticated, service_role, anon;

COMMENT ON FUNCTION current_user_store_brand_id() IS 'Get current user store_brand_id (bypasses RLS)';

-- Helper function to get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT
SECURITY DEFINER
SET search_path = public
LANGUAGE SQL
STABLE
AS $$
  SELECT role FROM users WHERE id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION get_user_role() TO authenticated, service_role, anon;

COMMENT ON FUNCTION get_user_role() IS 'Get current user role (bypasses RLS to avoid recursion)';

-- Function to automatically create user profile after signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    'store-brand-admin'
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION handle_new_user() IS 'Automatically create user profile when new auth user signs up';

-- Trigger to call handle_new_user function after user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON users
  FOR SELECT
  USING (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON users
  FOR UPDATE
  USING (auth.uid() = id);

-- Policy: Users can insert their own profile (fallback for trigger failures)
CREATE POLICY "Users can insert own profile"
  ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Policy: Super admins can read all users
CREATE POLICY "Super admins can read all users"
  ON users
  FOR SELECT
  USING (is_super_admin());

-- Policy: Super admins can update all users
CREATE POLICY "Super admins can update all users"
  ON users
  FOR UPDATE
  USING (is_super_admin());

