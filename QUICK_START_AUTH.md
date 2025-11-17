# Quick Start: Authentication Setup

## What Was Added

Supabase authentication has been successfully integrated into your app with the following features:

✅ **Email/Password Sign In & Sign Up**
✅ **Protected Admin Routes** - All `/admin/*` routes now require authentication
✅ **Persistent Sessions** - Auto-refresh and localStorage persistence
✅ **Role-Based Access Control** - Support for super-admin, restaurant-admin, and location-manager roles
✅ **Sign Out Functionality** - Accessible from sidebar
✅ **Loading States** - Smooth user experience with loading indicators
✅ **Automatic Profile Creation** - User profiles are created automatically via database trigger

## New Files Created

1. **`src/contexts/AuthContext.tsx`** - Authentication context provider
2. **`src/components/ProtectedRoute.tsx`** - Route wrapper for protected pages
3. **`src/pages/Login.tsx`** - Sign in page
4. **`src/pages/SignUp.tsx`** - Registration page
5. **`supabase/migrations/016_enable_auth.sql`** - Database migration for auth setup
6. **`AUTH_SETUP.md`** - Comprehensive authentication documentation

## Updated Files

1. **`src/App.tsx`** - Wrapped with AuthProvider and protected admin routes
2. **`src/pages/LandingPage.tsx`** - Added "Sign In" button to header
3. **`src/components/Sidebar.tsx`** - Added user avatar and sign out button
4. **`src/types/dashboard.ts`** - Updated UserRole type to match database

## Quick Setup (3 Steps)

### 1. Apply Database Migration

Run the SQL migration in your Supabase dashboard:

```bash
# Copy the contents of supabase/migrations/016_enable_auth.sql
# Paste and execute in: https://supabase.com/dashboard/project/YOUR_PROJECT/editor
```

Or using CLI:
```bash
supabase db push
```

### 2. Enable Email Auth in Supabase

1. Go to: **Authentication > Providers** in your Supabase dashboard
2. Enable the **Email** provider
3. (Optional) Disable email confirmation for testing: **Settings > Auth Settings > Enable email confirmations** → OFF

### 3. Test It Out

```bash
npm run dev
```

1. Visit `http://localhost:5173`
2. Click "Sign In" in the header
3. Click "Don't have an account? Sign up"
4. Create a test account
5. You'll be automatically signed in and redirected to `/admin`

## User Roles

The system supports three user roles:

| Role | Access Level |
|------|-------------|
| `super-admin` | Full access to all features including restaurants, locations, and events management |
| `restaurant-admin` | Access to manage their assigned restaurant's data |
| `location-manager` | Access to manage specific locations |

### Change User Role

After creating a user, update their role in the SQL editor:

```sql
UPDATE users
SET role = 'super-admin'
WHERE email = 'your-email@example.com';
```

## Routes Overview

### Public Routes (No Auth Required)
- `/` - Landing page
- `/login` - Sign in
- `/signup` - Registration
- `/display/:deviceId` - Public kiosk display

### Protected Routes (Auth Required)
- `/admin` - Main dashboard
- `/admin/assets` - Asset library
- `/admin/variants` - Ad variant manager
- `/admin/analytics` - Analytics
- `/admin/locations` - Locations map
- `/admin/location` - Location dashboard
- `/admin/settings` - Settings
- `/admin/devices` - Device manager
- `/admin/devices/:deviceId` - Device detail
- `/admin/live-stats` - Live statistics

### Super Admin Only
- `/admin/restaurants` - Restaurant management
- `/admin/locations-manager` - Location management
- `/admin/events` - Event management

## Architecture

### Authentication Flow

1. User signs up → Creates account in `auth.users`
2. Trigger fires → Creates profile in `public.users` table
3. User signs in → JWT token stored in localStorage
4. Protected routes check auth → Redirect to `/login` if not authenticated
5. User data synced to `currentUserAtom` → Available throughout app

### Context Hierarchy

```
App
├── JotaiProvider (Global state)
│   └── AuthProvider (Auth context)
│       └── BrowserRouter (Routing)
│           ├── Public Routes
│           └── ProtectedRoute Wrapper
│               └── Admin Routes
```

### Security Features

- ✅ **Row Level Security (RLS)** enabled on users table
- ✅ **Automatic token refresh** via Supabase client
- ✅ **Secure password storage** (handled by Supabase Auth)
- ✅ **Email verification** (optional, can be enabled)
- ✅ **Rate limiting** (configured in Supabase dashboard)

## Troubleshooting

### Can't sign in after creating account

**Issue:** Email confirmation is enabled but you haven't verified your email.

**Solution:** 
- Check your email for verification link, OR
- Disable email confirmation in Supabase dashboard for testing

### User profile not created

**Issue:** Trigger may not have fired properly.

**Solution:**
```sql
-- Check if trigger exists
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- Manually create profile if needed
INSERT INTO public.users (id, email, name, role)
SELECT id, email, 
       COALESCE(raw_user_meta_data->>'name', split_part(email, '@', 1)),
       'restaurant-admin'
FROM auth.users
WHERE id = 'USER_ID_HERE';
```

### Redirected to login immediately after signing in

**Issue:** User can't read their own profile due to RLS policies.

**Solution:** Verify RLS policies were created correctly:
```sql
SELECT * FROM pg_policies WHERE tablename = 'users';
```

### Role-based features not showing

**Issue:** User's role in database doesn't match expected values.

**Solution:**
```sql
-- Check user's current role
SELECT id, email, name, role FROM users WHERE email = 'your-email@example.com';

-- Update role if needed
UPDATE users SET role = 'super-admin' WHERE email = 'your-email@example.com';
```

## Next Steps

- [ ] Apply the database migration
- [ ] Enable email auth in Supabase dashboard
- [ ] Create a test account
- [ ] Promote your account to super-admin
- [ ] Test protected routes
- [ ] (Optional) Configure email templates
- [ ] (Optional) Add social auth providers (Google, GitHub, etc.)
- [ ] (Optional) Enable 2FA for super admin accounts

## Additional Resources

- **Full Documentation:** `AUTH_SETUP.md`
- **Supabase Auth Docs:** https://supabase.com/docs/guides/auth
- **RLS Policies Guide:** https://supabase.com/docs/guides/auth/row-level-security

---

**Questions?** Check the `AUTH_SETUP.md` file for more detailed information.





