# Quick Start - Debugging Restaurant Creation Issue

## ⚠️ If Auth Check is Hanging

The full diagnostic (`diagnoseRestaurantCreation`) might hang on the auth check. Use these instead:

### 🚀 Quick Commands (Run in Browser Console)

**1. Quick User Check (Fastest, use this first!):**
```javascript
await window.quickUserCheck()
```
This uses `getSession()` which doesn't make a network request and won't hang.

**2. Check Supabase Connection:**
```javascript
await window.checkSupabaseConnection()
```
This verifies your Supabase URL and connection.

**3. Full Diagnostics (if the above work):**
```javascript
await window.diagnoseRestaurantCreation()
```

## 🔍 What to Look For

### Expected Output from `quickUserCheck()`:

```
👤 Quick User Check

Checking session...
✅ Authenticated: your-email@example.com
   User ID: 81796d27-c8f5-49ea-ac7a-bb2c84d64780

Fetching profile...
✅ Profile found:
   Role: restaurant-admin
   Restaurant ID: (none)

Testing get_user_role()...
✅ get_user_role(): restaurant-admin
```

### If get_user_role() Returns NULL:

This is likely the issue! The function works when called directly but returns NULL during the RLS policy check.

**Fix**: Run `fix_restaurant_creation_policy.sql` in Supabase SQL Editor.

## 🔧 Quick Fix Steps

1. **Refresh your app** (to load the diagnostic tools)
2. **Run** `await window.quickUserCheck()` in console
3. **Check if** `get_user_role()` returns your actual role
4. **If it works**, try creating a restaurant again
5. **If it still fails**, run the SQL fix:

### SQL Fix (Supabase Dashboard → SQL Editor):

```sql
-- Recreate function with proper permissions
DROP FUNCTION IF EXISTS get_user_role();

CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT
SECURITY DEFINER
SET search_path = public
LANGUAGE SQL
STABLE
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION get_user_role() TO authenticated, service_role, anon;

-- Recreate policy
DROP POLICY IF EXISTS "Restaurant admins can create restaurants" ON restaurants;

CREATE POLICY "Restaurant admins can create restaurants"
  ON restaurants
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND get_user_role() IN ('restaurant-admin', 'super-admin')
  );
```

6. **Try creating restaurant again**

## 🐛 Common Issues

### Issue: "Not authenticated (no session)"
**Solution**: Sign out and sign back in

### Issue: "Profile not found"
**Solution**: Your user profile wasn't created. Check if user exists in database:
```sql
SELECT * FROM users WHERE id = auth.uid();
```

### Issue: "get_user_role() returns NULL"
**Solution**: Run the SQL fix above

### Issue: "Role does not allow restaurant creation"
**Solution**: Update your role in database:
```sql
UPDATE users SET role = 'restaurant-admin' WHERE id = auth.uid();
```

## 📞 Still Not Working?

Share the output from:
1. `window.quickUserCheck()`
2. `window.checkSupabaseConnection()`
3. The exact error message you're seeing

And we'll dig deeper!

---

## Alternative: Manual Test via SQL

If the JavaScript diagnostics aren't working, you can test directly in Supabase SQL Editor:

```sql
-- Check your auth and role
SELECT 
  auth.uid() as my_user_id,
  get_user_role() as my_role,
  EXISTS(SELECT 1 FROM users WHERE id = auth.uid()) as profile_exists;

-- Check the policy condition
SELECT 
  auth.uid() IS NOT NULL as auth_ok,
  get_user_role() IN ('restaurant-admin', 'super-admin') as role_ok;

-- Try inserting a test restaurant
INSERT INTO restaurants (name, brand_name, owner_id)
VALUES ('Test Restaurant', 'Test Restaurant', auth.uid())
RETURNING *;

-- Clean up (if above worked)
DELETE FROM restaurants WHERE name = 'Test Restaurant';
```

This will show you exactly which part is failing.





