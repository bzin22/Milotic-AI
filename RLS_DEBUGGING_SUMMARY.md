# RLS Restaurant Creation Issue - Debugging Summary

## Problem Statement

A user with `restaurant-admin` role cannot create restaurants and gets this error:
```
Error: new row violates row-level security policy for table "restaurants"
```

## What We Know

From your console logs:
- ✅ `get_user_role()` returns `"restaurant-admin"` when called from client
- ✅ User ID: `81796d27-c8f5-49ea-ac7a-bb2c84d64780`
- ✅ Insert data looks correct (name: "Cafe", brand_name: "Cafe")
- ❌ INSERT fails with error code `42501` (RLS policy violation)

## The Mystery

The puzzling part: **`get_user_role()` works when you call it directly, but the INSERT still fails.**

This suggests the RLS policy evaluation is different from the direct function call.

## How to Debug & Fix

### 🔍 Step 1: Run Browser Diagnostics (Do This First!)

1. Refresh your app (to load the new diagnostic utilities)
2. Open browser console
3. Run:
   ```javascript
   await window.diagnoseRestaurantCreation()
   ```

This will:
- Test authentication
- Verify user profile in database
- Test `get_user_role()` function
- Evaluate policy conditions
- **Actually attempt an INSERT** to see the exact error

**Expected Outcome**: This will tell us if the issue is client-side or server-side.

### 🔧 Step 2: Try the Fix Script

If diagnostics show everything looks correct but INSERT still fails, run this in Supabase SQL Editor:

**File**: `fix_restaurant_creation_policy.sql`

This script will:
1. Recreate the `get_user_role()` function cleanly
2. Recreate the INSERT policy
3. Add explicit permissions
4. Test that everything works

**To run**:
1. Go to Supabase Dashboard → SQL Editor
2. Copy contents of `fix_restaurant_creation_policy.sql`
3. Run it while authenticated as your restaurant-admin user
4. Check the output messages

### 🔬 Step 3: SQL-Level Diagnostics (If Still Failing)

If the fix script doesn't work, run the detailed diagnostics:

**File**: `diagnose_rls_issue.sql`

This will show:
- Current authentication state
- User record in database
- Actual policy definitions
- What `get_user_role()` returns server-side
- Whether policy conditions pass

**To run**:
1. Go to Supabase Dashboard → SQL Editor
2. Copy contents of `diagnose_rls_issue.sql`
3. Run it while authenticated as your restaurant-admin user
4. Look for ❌ FAIL markers in the results

## Possible Root Causes

Based on the symptoms, here are the likely issues:

### 1. Function Returns NULL During Policy Check
**Why**: Even though it works when called directly, during INSERT policy evaluation it might return NULL
**Fix**: Ensure user exists in users table and function has proper permissions

### 2. Permission Issue on Function
**Why**: The function might not have EXECUTE permission for the right roles
**Fix**: The fix script grants to `authenticated`, `service_role`, and `anon`

### 3. Users Table RLS Blocking Function
**Why**: The `get_user_role()` function queries the users table, which has RLS enabled
**Fix**: Function is marked `SECURITY DEFINER` which should bypass RLS, but might need refresh

### 4. Policy Definition Mismatch
**Why**: The actual policy in the database might be different from what's in migrations
**Fix**: The fix script recreates the policy from scratch

### 5. Transaction Timing Issue
**Why**: The function might be evaluated before the user's auth state is fully established
**Fix**: Mark function as `STABLE` (done in fix script) to ensure consistent results within transaction

## Files Added

### Documentation
- `RLS_DEBUGGING_SUMMARY.md` (this file) - Quick reference guide
- `DEBUGGING_RLS_RESTAURANT_CREATION.md` - Detailed guide with examples

### Scripts
- `fix_restaurant_creation_policy.sql` - Potential fix to run in Supabase
- `diagnose_rls_issue.sql` - Detailed SQL diagnostics

### Code
- `src/utils/diagnostics.ts` - Browser console diagnostic functions
- Enhanced logging in:
  - `src/services/supabase/restaurantService.ts`
  - `src/contexts/AuthContext.tsx`

## Quick Reference Commands

### Browser Console
```javascript
// Full diagnostics
await window.diagnoseRestaurantCreation()

// Quick user check
await window.quickUserCheck()
```

### SQL (in Supabase SQL Editor)
```sql
-- Check current user and role
SELECT auth.uid(), get_user_role();

-- Check policy condition
SELECT 
  auth.uid() IS NOT NULL as has_auth,
  get_user_role() as role,
  get_user_role() IN ('restaurant-admin', 'super-admin') as role_check;

-- Check user record
SELECT * FROM users WHERE id = auth.uid();
```

## What to Share

If you need more help, share:
1. Output from `window.diagnoseRestaurantCreation()`
2. Output from running `diagnose_rls_issue.sql`
3. Whether `fix_restaurant_creation_policy.sql` helped or not
4. Any error messages from the fix script

## Expected Resolution Path

**Most Likely**: Run `fix_restaurant_creation_policy.sql` and the issue will be resolved.

**If That Doesn't Work**: The diagnostics will show exactly what's wrong (likely the function returning NULL during policy evaluation).

**Worst Case**: We might need to use the alternative policy approach (commented in the fix script) that uses `EXISTS` instead of calling the function.

---

## Next Action for You

**👉 Run this now:**
```javascript
await window.diagnoseRestaurantCreation()
```

Then share the output so we can see exactly what's happening!





