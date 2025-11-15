-- Enable RLS (Row Level Security) on users table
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

-- Policy: Super admins can read all users
CREATE POLICY "Super admins can read all users"
  ON users
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'super-admin'
    )
  );

-- Policy: Super admins can update all users
CREATE POLICY "Super admins can update all users"
  ON users
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'super-admin'
    )
  );

-- Function to automatically create user profile after signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  -- Only create profile if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = NEW.id) THEN
    INSERT INTO public.users (id, email, name, role)
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
      'restaurant-admin'
    );
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger to call handle_new_user function after user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Enable RLS on restaurants table
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own restaurant
CREATE POLICY "Users can read own restaurant"
  ON restaurants
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND (users.restaurant_id = restaurants.id OR users.role = 'super-admin')
    )
  );

-- Policy: Restaurant admins can update their restaurant
CREATE POLICY "Restaurant admins can update own restaurant"
  ON restaurants
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.restaurant_id = restaurants.id
      AND users.role IN ('restaurant-admin', 'super-admin')
    )
  );

-- Policy: Super admins can manage all restaurants
CREATE POLICY "Super admins can manage restaurants"
  ON restaurants
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'super-admin'
    )
  );

-- Enable RLS on products table
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read products from their restaurant
CREATE POLICY "Users can read restaurant products"
  ON products
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND (users.restaurant_id = products.restaurant_id OR users.role = 'super-admin')
    )
  );

-- Policy: Users can manage products from their restaurant
CREATE POLICY "Users can manage restaurant products"
  ON products
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND (users.restaurant_id = products.restaurant_id OR users.role = 'super-admin')
    )
  );

-- Enable RLS on ad_variants table
ALTER TABLE ad_variants ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read ad variants from their restaurant
CREATE POLICY "Users can read restaurant ad variants"
  ON ad_variants
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND (users.restaurant_id = ad_variants.restaurant_id OR users.role = 'super-admin')
    )
  );

-- Policy: Users can manage ad variants from their restaurant
CREATE POLICY "Users can manage restaurant ad variants"
  ON ad_variants
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND (users.restaurant_id = ad_variants.restaurant_id OR users.role = 'super-admin')
    )
  );

-- Enable RLS on locations table
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read locations from their restaurant
CREATE POLICY "Users can read restaurant locations"
  ON locations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND (users.restaurant_id = locations.restaurant_id OR users.role = 'super-admin')
    )
  );

-- Policy: Users can manage locations from their restaurant
CREATE POLICY "Users can manage restaurant locations"
  ON locations
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND (users.restaurant_id = locations.restaurant_id OR users.role = 'super-admin')
    )
  );

-- Enable RLS on devices table (read-only for non-super-admins)
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read devices from their restaurant locations
CREATE POLICY "Users can read restaurant devices"
  ON devices
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      JOIN locations ON locations.restaurant_id = users.restaurant_id
      WHERE users.id = auth.uid()
      AND devices.location_id = locations.id
    )
    OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'super-admin'
    )
  );

-- Policy: Super admins can manage all devices
CREATE POLICY "Super admins can manage devices"
  ON devices
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'super-admin'
    )
  );

