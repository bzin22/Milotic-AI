# Debugging Restaurant Creation RLS Issue

## Problem
Users with `restaurant-admin` role are getting the error:
```
Error: new row violates row-level security policy for table "restaurants"
```

## Logging Added

### 1. AuthContext.tsx
Added comprehensive logging to track user authentication and role initialization:

- **User Profile Fetching**: Logs when fetching user profile from database
- **Role Verification**: Tests `get_user_role()` RPC function to verify it returns the correct role
- **User Creation**: Logs when creating a new user profile (if doesn't exist)
- **Restaurant Association**: Logs when fetching associated restaurant

**Key Log Markers:**
- `🔍 [AuthContext]` - Debug info
- `✅ [AuthContext]` - Success messages
- `❌ [AuthContext]` - Errors
- `⚠️ [AuthContext]` - Warnings

### 2. restaurantService.ts - createRestaurant()
Added detailed logging before and during restaurant creation:

- **Auth User Check**: Logs current authenticated user details
- **User Profile Verification**: Fetches and logs user profile from database
- **Role Function Test**: Tests `get_user_role()` to verify it returns correct role
- **Insert Data**: Logs the exact data being inserted
- **Error Details**: Comprehensive error logging including code, details, and hints
- **RLS Violation Detection**: Special handling for error code `42501` (RLS violation)

**Key Log Markers:**
- `🔍 [createRestaurant]` - Debug info
- `✅ [createRestaurant]` - Success messages
- `❌ [createRestaurant]` - Errors

### 3. RestaurantOnboarding.tsx
Already has logging (lines 31-74) that was in place before:

- Logs auth user details
- Fetches and logs user profile from database
- Tests `get_user_role()` function
- Logs insert data and results

## What to Look For

When you try to create a restaurant with a `restaurant-admin` user, check the browser console for:

### 1. **User Role in Database**
Look for logs like:
```
🔍 [AuthContext] User profile data: { id: "...", email: "...", role: "restaurant-admin", ... }
```

**Expected**: `role: "restaurant-admin"`
**If different**: The user's role in the database is incorrect

### 2. **get_user_role() Function Result**
Look for logs like:
```
🔍 [AuthContext] get_user_role() test: "restaurant-admin"
🔍 [createRestaurant] get_user_role() result: "restaurant-admin"
```

**Expected**: Should return `"restaurant-admin"` or `"super-admin"`
**If null or different**: The `get_user_role()` function is not working correctly

### 3. **Authentication State**
Look for logs like:
```
🔍 [createRestaurant] Auth user: { id: "...", email: "...", role: "authenticated" }
```

**Expected**: `id` should be present and match the user's ID
**If missing**: User is not authenticated properly

### 4. **RLS Policy Violation Details**
If you get the RLS error, look for:
```
❌ [createRestaurant] RLS POLICY VIOLATION DETECTED
   → This means the INSERT policy on restaurants table is blocking the operation
   → Required: auth.uid() IS NOT NULL AND get_user_role() IN ('restaurant-admin', 'super-admin')
   → Check if get_user_role() is returning the correct role for this user
```

## Common Issues and Solutions

### Issue 1: get_user_role() returns NULL
**Cause**: The function can't find the user in the users table
**Solution**: Verify user exists in users table with correct ID

```sql
-- Check if user exists
SELECT id, email, role FROM users WHERE id = 'USER_ID_HERE';
```

### Issue 2: Role is incorrect in database
**Cause**: User was created with wrong role or role wasn't set
**Solution**: Update the user's role

```sql
-- Update user role
UPDATE users SET role = 'restaurant-admin' WHERE id = 'USER_ID_HERE';
```

### Issue 3: get_user_role() function error
**Cause**: The function might have an error or security issue
**Solution**: Check the function definition

```sql
-- Check function definition
SELECT prosrc FROM pg_proc WHERE proname = 'get_user_role';
```

### Issue 4: auth.uid() is NULL
**Cause**: User is not authenticated or session expired
**Solution**: Have user sign out and sign back in

## Testing the RLS Policy Manually

You can test the policy manually using SQL:

```sql
-- 1. Check current user
SELECT auth.uid();

-- 2. Check what get_user_role() returns
SELECT get_user_role();

-- 3. Check user's actual role in database
SELECT role FROM users WHERE id = auth.uid();

-- 4. Try the policy conditions
SELECT 
  auth.uid() IS NOT NULL as auth_check,
  get_user_role() as role_result,
  get_user_role() IN ('restaurant-admin', 'super-admin') as role_check;
```

## Next Steps

### Option 1: Browser Console Diagnostics (Recommended First)

1. **Open your browser console** while logged in as the restaurant-admin user
2. **Run the diagnostic function**:
   ```javascript
   await window.diagnoseRestaurantCreation()
   ```
3. **Review the output** - it will test:
   - Authentication status
   - User profile in database
   - get_user_role() function
   - Policy conditions
   - Actual INSERT attempt
4. **Share the console output** to see what's failing

Quick check alternative:
```javascript
await window.quickUserCheck()
```

### Option 2: SQL Diagnostics (For Database-Level Issues)

1. **Open Supabase SQL Editor**
2. **Ensure you're authenticated** as the restaurant-admin user having issues
3. **Run the queries** in `diagnose_rls_issue.sql`
4. **Review the results** - look for any ❌ FAIL markers
5. **Share the SQL query results**

The combination of browser and SQL diagnostics will help pinpoint exactly where the RLS policy check is failing.

## Files Created for Debugging

- **`DEBUGGING_RLS_RESTAURANT_CREATION.md`** (this file) - Full guide
- **`diagnose_rls_issue.sql`** - SQL queries to run in Supabase SQL Editor  
- **`src/utils/diagnostics.ts`** - Browser console diagnostic functions
- Enhanced logging in:
  - `src/services/supabase/restaurantService.ts` - createRestaurant()
  - `src/contexts/AuthContext.tsx` - fetchUserProfile()
  - `src/pages/RestaurantOnboarding.tsx` - Already had logging

