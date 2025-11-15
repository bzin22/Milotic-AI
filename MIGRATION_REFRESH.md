# Database Migration Refresh - November 2024

## Summary

The Supabase migrations have been completely rebuilt from scratch into a clean, logical set of 11 migrations. This resolves the auth hanging issues and creates a solid foundation for the application.

## What Changed

### Issues Fixed

1. **Auth Hanging on Login/Signup** - FIXED
   - **Root Cause**: Recursive RLS policies checking the `users` table while querying the `users` table created infinite loops
   - **Solution**: Implemented `SECURITY DEFINER` helper functions (`is_super_admin()`, `current_user_restaurant_id()`) that bypass RLS to avoid recursion

2. **User Profile Creation** - FIXED
   - **Root Cause**: Trigger wasn't properly linked to auth.users, potential RLS conflicts
   - **Solution**: Proper trigger setup with `SECURITY DEFINER` and `ON CONFLICT DO NOTHING` for idempotency

3. **Messy Migration History** - FIXED
   - **Root Cause**: 22 migrations including many "fix" migrations (017-020 and two timestamped ones)
   - **Solution**: Consolidated into 11 clean, logical migrations

### New Migration Structure

**Note**: Migrations follow Supabase's naming convention: `YYYYMMDDHHMMSS_description.sql`

```
20251115120000_init.sql                   - Base functions (update_updated_at_column)
20251115120100_users_and_auth.sql         - Users table + auth trigger + helper functions
20251115120200_restaurants.sql            - Restaurants table
20251115120300_locations.sql              - Locations table
20251115120400_products.sql               - Products + Product Assets
20251115120500_ad_variants.sql            - Ad Variants
20251115120600_devices.sql                - Devices + Device Ads
20251115120700_engagement_events.sql      - Engagement Events + Ad Stats + Device Stats
20251115120800_deployments.sql            - Location Deployments
20251115120900_metadata.sql               - Nearby Events + Waitlist + Style References
20251115121000_storage.sql                - Storage buckets and policies
```

## Key Technical Improvements

### 1. Helper Functions to Prevent RLS Recursion

```sql
-- Bypasses RLS to check if current user is super admin
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
LANGUAGE SQL
AS $$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND role = 'super-admin'
  );
$$;

-- Bypasses RLS to get current user's restaurant_id
CREATE OR REPLACE FUNCTION current_user_restaurant_id()
RETURNS UUID
SECURITY DEFINER
SET search_path = public
LANGUAGE SQL
AS $$
  SELECT restaurant_id FROM users WHERE id = auth.uid();
$$;
```

### 2. Proper Auth Trigger

```sql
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
    'restaurant-admin'
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$;
```

### 3. Clean RLS Policies

All policies now use the helper functions instead of recursive subqueries:

```sql
-- BEFORE (causes recursion):
CREATE POLICY "Super admins can read all users"
  ON users FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users  -- ❌ Recursive check!
      WHERE users.id = auth.uid()
      AND users.role = 'super-admin'
    )
  );

-- AFTER (uses helper):
CREATE POLICY "Super admins can read all users"
  ON users FOR SELECT
  USING (is_super_admin());  -- ✅ No recursion!
```

## How to Apply

### Option 1: Fresh Database (Recommended)

If you don't have important data:

```bash
# Reset the database
supabase db reset

# This will apply all migrations in order
```

### Option 2: Existing Database

If you have data you want to keep:

```bash
# 1. Backup your data first
# Go to Supabase Dashboard > Database > Backups

# 2. Drop all tables manually
# Go to SQL Editor and run:
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;

# 3. Apply migrations
supabase db push
```

## Testing the Fix

After applying migrations:

1. **Test Signup**:
   ```bash
   npm run dev
   # Navigate to /signup
   # Create a new account
   # Should not hang ✅
   ```

2. **Test Login**:
   ```bash
   # Navigate to /login
   # Sign in with test account
   # Should redirect to /admin or /onboarding ✅
   ```

3. **Verify User Profile**:
   ```bash
   # Go to Supabase Dashboard > Table Editor > users
   # Verify new user was created with correct data ✅
   ```

4. **Test Restaurant Creation**:
   ```bash
   # As a new user, go through onboarding
   # Create a restaurant
   # Should work without errors ✅
   ```

## What to Expect

### First Signup Flow

1. User fills out signup form
2. Supabase Auth creates user in `auth.users`
3. Trigger fires and creates profile in `public.users` with role='restaurant-admin'
4. User is redirected to onboarding (no restaurant yet)
5. User creates their first restaurant
6. User is now linked to restaurant

### Super Admin Setup

To create a super admin:

```sql
-- Option 1: Via SQL Editor
UPDATE users 
SET role = 'super-admin' 
WHERE email = 'your-email@example.com';

-- Option 2: Via script (if you have one)
npm run update:user:role
```

## Migration Files Removed

The following 22 files were removed and consolidated:

- `001_devices.sql` → Merged into `007_devices.sql`
- `002_engagement_events.sql` → Merged into `008_engagement_events.sql`
- `003_device_ads.sql` → Merged into `007_devices.sql`
- `004_ad_stats.sql` → Merged into `008_engagement_events.sql`
- `005_storage_setup.sql` → Improved as `011_storage.sql`
- `006_users.sql` → Rewritten as `002_users_and_auth.sql`
- `007_restaurants.sql` → Cleaned up as `003_restaurants.sql`
- `008_locations.sql` → Cleaned up as `004_locations.sql`
- `009_products.sql` → Merged into `005_products.sql`
- `010_product_assets.sql` → Merged into `005_products.sql`
- `011_ad_variants.sql` → Cleaned up as `006_ad_variants.sql`
- `012_nearby_events.sql` → Merged into `010_metadata.sql`
- `013_location_deployments.sql` → Cleaned up as `009_deployments.sql`
- `014_waitlist.sql` → Merged into `010_metadata.sql`
- `015_style_references.sql` → Merged into `010_metadata.sql`
- `016_auth_setup.sql` → Merged into `002_users_and_auth.sql`
- `017_fix_user_roles.sql` → No longer needed (roles correct from start)
- `018_allow_restaurant_creation.sql` → Merged into `003_restaurants.sql`
- `019_allow_user_self_insert.sql` → Merged into `002_users_and_auth.sql`
- `020_fix_users_super_admin_policy.sql` → Merged into `002_users_and_auth.sql`
- `20251109215129_*.sql` → Duplicate waitlist, merged into `010_metadata.sql`
- `20251109223310_*.sql` → Waitlist policy, merged into `010_metadata.sql`

## Notes

- All migrations use proper foreign key constraints with `ON DELETE CASCADE` or `ON DELETE SET NULL`
- All tables have `created_at` and `updated_at` timestamps
- All tables have appropriate indexes for performance
- All tables have proper comments for documentation
- RLS is enabled on all tables with appropriate policies
- Storage buckets are properly configured with size limits and MIME type restrictions

## Support

If you encounter any issues:

1. Check Supabase logs: Dashboard > Logs
2. Check browser console for errors
3. Verify environment variables are set correctly
4. Ensure Supabase CLI is up to date: `supabase --version`

