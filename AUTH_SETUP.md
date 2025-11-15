# Authentication Setup Guide

## Overview

Supabase authentication with email/password has been added to the app. All `/admin/*` routes are now protected and require authentication.

## Features

- **Email/Password Authentication**: Users can sign up and sign in with email and password
- **Protected Routes**: All admin routes require authentication
- **User Profiles**: Automatic user profile creation in the `users` table
- **Role-Based Access**: Support for `super-admin`, `restaurant-admin`, and `location-manager` roles
- **Persistent Sessions**: Sessions are stored in localStorage and persist across page refreshes
- **Sign Out**: Users can sign out from the sidebar

## Setup Instructions

### 1. Apply Database Migration

Run the auth migration to set up triggers and RLS policies:

```bash
# Using Supabase Dashboard
# 1. Go to SQL Editor: https://supabase.com/dashboard/project/YOUR_PROJECT_REF/editor
# 2. Copy the contents of supabase/migrations/016_enable_auth.sql
# 3. Execute the SQL

# OR using Supabase CLI
supabase db push
```

### 2. Enable Email Auth in Supabase Dashboard

1. Go to: https://supabase.com/dashboard/project/YOUR_PROJECT_REF/auth/providers
2. Enable **Email** provider
3. Configure email settings:
   - **Enable Email Confirmations**: Optional (recommended for production)
   - **Secure Email Change**: Enabled (recommended)
   - **Secure Password Change**: Enabled (recommended)

### 3. Configure Email Templates (Optional)

If you enabled email confirmations, customize the email templates:
- Go to: https://supabase.com/dashboard/project/YOUR_PROJECT_REF/auth/templates
- Customize the confirmation, reset password, and other email templates

### 4. Test Authentication

1. Start the dev server: `npm run dev`
2. Navigate to `/signup` to create a test account
3. Sign in at `/login`
4. You should be redirected to `/admin` dashboard
5. Test sign out from the sidebar

## User Roles

The system supports three roles:

- **`super-admin`**: Full access to all features including restaurant and location management
- **`restaurant-admin`**: Access to manage their restaurant's data
- **`location-manager`**: Access to manage specific locations

### Changing User Roles

Use the provided script to update user roles:

```bash
npm run update:user:role
```

Or manually in SQL:

```sql
UPDATE users
SET role = 'super-admin'
WHERE email = 'your-email@example.com';
```

## Routes

### Public Routes
- `/` - Landing page
- `/login` - Sign in page
- `/signup` - Sign up page
- `/display/:deviceId` - Public display for Pi kiosk mode

### Protected Routes (Require Authentication)
- `/admin` - Main dashboard
- `/admin/assets` - Asset library
- `/admin/variants` - Ad variant manager
- `/admin/analytics` - Analytics
- `/admin/locations` - Locations map
- `/admin/location` - Location dashboard
- `/admin/settings` - Settings
- `/admin/devices` - Device manager (super admin)
- `/admin/devices/:deviceId` - Device detail
- `/admin/live-stats` - Live statistics
- `/admin/restaurants` - Restaurant manager (super admin only)
- `/admin/locations-manager` - Location manager (super admin only)
- `/admin/events` - Event manager (super admin only)

## Implementation Details

### Components

1. **`AuthContext`** (`src/contexts/AuthContext.tsx`)
   - Manages authentication state
   - Provides `signIn`, `signUp`, `signOut` functions
   - Syncs with `currentUserAtom` for app-wide user state

2. **`ProtectedRoute`** (`src/components/ProtectedRoute.tsx`)
   - Wrapper component for protected routes
   - Shows loading spinner while checking auth
   - Redirects to `/login` if not authenticated

3. **`Login`** (`src/pages/Login.tsx`)
   - Email/password sign-in form
   - Link to sign-up page

4. **`SignUp`** (`src/pages/SignUp.tsx`)
   - Email/password registration form
   - Password confirmation
   - Automatic profile creation

5. **`Sidebar`** (Updated)
   - Shows user avatar with initials
   - Sign out button at bottom
   - Role-based navigation (super admin features only visible to super admins)

### Database Schema

The `users` table is linked to Supabase Auth:

```sql
users (
  id UUID PRIMARY KEY,          -- References auth.users(id)
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,           -- 'super-admin' | 'restaurant-admin' | 'location-manager'
  restaurant_id UUID,           -- FK to restaurants table
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

### Row Level Security (RLS)

RLS policies ensure:
- Users can read and update their own profile
- Super admins can read and update all profiles
- Profile creation is automatic via trigger when auth user is created

## Troubleshooting

### "User not found" after sign up
- Check if the trigger `on_auth_user_created` is working
- Verify the migration was applied successfully
- Check Supabase logs for errors

### Can't sign in
- Verify email confirmation is not required (or check your email)
- Check Supabase Auth logs in dashboard
- Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set correctly

### Redirected to login immediately after signing in
- Check browser console for errors
- Verify the user profile exists in `users` table
- Check that RLS policies allow the user to read their profile

### Role-based features not showing
- Verify the user's role in the database
- Check that `currentUserAtom` is being set correctly
- Ensure the Sidebar component is reading the role properly

## Security Notes

- Never commit `.env.local` with real credentials
- Use email confirmation in production
- Enable rate limiting in Supabase Auth settings
- Review and adjust RLS policies for your specific use case
- Consider adding 2FA for super admin accounts
