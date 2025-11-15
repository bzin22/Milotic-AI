# Auth Testing Guide

Quick guide to test that the auth fixes are working.

## Prerequisites

1. Apply the new migrations:
```bash
supabase db reset
# This will drop everything and reapply all migrations
```

2. Start the dev server:
```bash
npm run dev
```

## Test 1: Signup Flow

1. Navigate to `http://localhost:5173/signup`
2. Fill in the form:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
   - Confirm Password: password123
3. Click "Sign Up"

**Expected Result**: 
- ✅ No hanging or infinite loops
- ✅ "Account created successfully!" toast message
- ✅ Redirect to `/onboarding` (since new user has no restaurant)

**Verify in Database**:
```sql
-- Go to Supabase Dashboard > SQL Editor
SELECT 
  u.id, 
  u.email, 
  u.name, 
  u.role, 
  u.restaurant_id,
  au.email as auth_email
FROM users u
JOIN auth.users au ON au.id = u.id
WHERE u.email = 'test@example.com';

-- Should show:
-- - Both users.id and auth.users.id match
-- - role = 'restaurant-admin'
-- - restaurant_id = NULL (until they create one)
```

## Test 2: Login Flow

1. Sign out (if logged in)
2. Navigate to `http://localhost:5173/login`
3. Enter credentials:
   - Email: test@example.com
   - Password: password123
4. Click "Sign In"

**Expected Result**:
- ✅ No hanging
- ✅ Redirect to `/onboarding` (or `/admin` if restaurant exists)
- ✅ User info loads in sidebar

## Test 3: Restaurant Creation (Onboarding)

1. After signup, you should be at `/onboarding`
2. Fill in restaurant details:
   - Restaurant Name: Test Restaurant
   - Brand Name: Test Brand
3. Submit the form

**Expected Result**:
- ✅ Restaurant created successfully
- ✅ User's `restaurant_id` is updated
- ✅ Redirect to `/admin`

**Verify in Database**:
```sql
SELECT 
  u.id, 
  u.email, 
  u.restaurant_id,
  r.id as restaurant_id,
  r.brand_name
FROM users u
LEFT JOIN restaurants r ON r.id = u.restaurant_id
WHERE u.email = 'test@example.com';

-- Should show:
-- - restaurant_id is now set
-- - restaurant brand_name matches what you entered
```

## Test 4: Super Admin Access

1. Promote your user to super admin:
```sql
UPDATE users 
SET role = 'super-admin' 
WHERE email = 'test@example.com';
```

2. Refresh the page
3. Navigate to `/admin`

**Expected Result**:
- ✅ Can see all restaurants (not just your own)
- ✅ Can create/edit any restaurant
- ✅ Can view all users

## Test 5: RLS Policies Work

Test that users can only see their own restaurant's data:

1. Create a second user account (via signup)
2. Create a restaurant for that user
3. Try to access the first user's restaurant

**Expected Result**:
- ✅ User A can only see Restaurant A's data
- ✅ User B can only see Restaurant B's data
- ✅ Super admins can see all data

## Common Issues

### Issue: "Failed to load data" error

**Solution**: Check Supabase logs for RLS policy errors. Likely need to verify helper functions are created:

```sql
SELECT * FROM pg_proc WHERE proname IN ('is_super_admin', 'current_user_restaurant_id');
-- Should return 2 rows
```

### Issue: User profile not created on signup

**Solution**: Check if trigger exists:

```sql
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
-- Should return 1 row
```

If missing, manually run the handle_new_user function:

```sql
-- Run migration 002 again
```

### Issue: Still hanging on login

**Solution**: Check for recursive policies:

```sql
-- Look for any policies that query the same table they're on
SELECT 
  schemaname,
  tablename,
  policyname,
  pg_get_expr(qual, (schemaname || '.' || tablename)::regclass) as using_clause
FROM pg_policies
WHERE using_clause LIKE '%FROM users%'
AND tablename = 'users';

-- Should use is_super_admin() function, not subqueries
```

## Success Checklist

- [ ] Can sign up without hanging
- [ ] User profile created automatically in `users` table
- [ ] Can log in without hanging
- [ ] Can create restaurant during onboarding
- [ ] Restaurant data loads correctly
- [ ] Super admin can see all data
- [ ] Regular users can only see their own restaurant's data
- [ ] Can log out and log back in

## Next Steps

Once all tests pass:

1. Delete test data:
```sql
DELETE FROM users WHERE email LIKE '%test%';
DELETE FROM restaurants WHERE brand_name LIKE '%Test%';
```

2. Create your real super admin account:
```bash
# Sign up via the UI with your real email
# Then promote to super admin:
UPDATE users SET role = 'super-admin' WHERE email = 'your-real-email@example.com';
```

3. Start using the platform! 🎉

