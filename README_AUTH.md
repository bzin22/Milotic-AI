# Authentication Quick Start

## For Users

### Sign In
Navigate to `/login` or click "Sign in" from the landing page.

**Options:**
- Email + Password
- Google (if enabled)

### Sign Up
Navigate to `/signup` or click "Sign up" from the login page.

**Requirements:**
- Valid email address
- Password (minimum 6 characters)
- Full name

### Forgot Password
1. Click "Forgot password?" on login page (coming soon)
2. Enter your email
3. Check your inbox for reset link
4. Create new password

## For Developers

### Quick Setup

1. **Apply migration:**
```bash
# Using Supabase CLI
supabase db push

# Or manually run supabase/migrations/016_auth_setup.sql in SQL Editor
```

2. **Enable providers in Supabase Dashboard:**
   - Go to Authentication → Providers
   - Enable Email
   - Enable Google (optional)

3. **Create a super admin:**
```bash
npm run update:user:role
# Or via SQL:
# UPDATE users SET role = 'super-admin' WHERE email = 'your-email@example.com';
```

4. **Test it:**
```bash
npm run dev
# Navigate to http://localhost:5173/admin
# You should be redirected to login
```

### Files Added

- `src/contexts/AuthContext.tsx` - Authentication state management
- `src/components/ProtectedRoute.tsx` - Route wrapper for auth
- `src/pages/Login.tsx` - Sign in page
- `src/pages/SignUp.tsx` - Registration page
- `supabase/migrations/016_auth_setup.sql` - RLS policies and triggers

### Files Modified

- `src/App.tsx` - Added auth routes and protected admin routes
- `src/components/Sidebar.tsx` - Added sign out button and user avatar

### Using Authentication in Components

```typescript
import { useAuth } from '../contexts/AuthContext'

function MyComponent() {
  const { user, signOut, loading } = useAuth()
  
  if (loading) return <div>Loading...</div>
  
  return (
    <div>
      <p>Welcome {user?.email}</p>
      <button onClick={signOut}>Sign Out</button>
    </div>
  )
}
```

### Accessing Current User Profile

```typescript
import { useAtom } from 'jotai'
import { currentUserAtom } from '../store/atoms'

function MyComponent() {
  const [currentUser] = useAtom(currentUserAtom)
  
  return (
    <div>
      <p>Name: {currentUser?.name}</p>
      <p>Role: {currentUser?.role}</p>
      <p>Restaurant: {currentUser?.restaurant?.name}</p>
    </div>
  )
}
```

### Role-Based Access

```typescript
import { useAtom } from 'jotai'
import { currentUserAtom } from '../store/atoms'

function SuperAdminFeature() {
  const [currentUser] = useAtom(currentUserAtom)
  
  if (currentUser?.role !== 'super-admin') {
    return <div>Access denied</div>
  }
  
  return <div>Super admin content</div>
}
```

## Testing

### Test Accounts

Create test accounts with different roles:

```sql
-- Super admin
INSERT INTO auth.users (email, encrypted_password, email_confirmed_at)
VALUES ('admin@test.com', crypt('password123', gen_salt('bf')), now());

UPDATE users SET role = 'super-admin' WHERE email = 'admin@test.com';

-- Restaurant admin
INSERT INTO auth.users (email, encrypted_password, email_confirmed_at)
VALUES ('restaurant@test.com', crypt('password123', gen_salt('bf')), now());

-- Link to restaurant
UPDATE users SET restaurant_id = 'restaurant-uuid' WHERE email = 'restaurant@test.com';
```

### Testing Checklist

- [ ] Can sign up with email/password
- [ ] Can sign in with email/password
- [ ] Can sign in with Google (if enabled)
- [ ] Unauthenticated users redirected to login
- [ ] Can access admin routes after login
- [ ] Can sign out
- [ ] Super admin sees extra nav items
- [ ] Restaurant admin sees only their restaurant data
- [ ] RLS policies prevent unauthorized data access

## Troubleshooting

**Problem:** "Invalid login credentials"
- Check email and password are correct
- Verify user exists in Supabase Dashboard → Authentication → Users

**Problem:** Infinite redirect loop
- Clear browser localStorage
- Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are correct

**Problem:** Can't see any data after login
- Check user has `restaurant_id` set
- Verify RLS policies are applied: `SELECT * FROM pg_policies;`

**Problem:** Google OAuth not working
- Check redirect URIs in Google Cloud Console
- Verify Client ID/Secret in Supabase

For more details, see [AUTH_SETUP.md](./AUTH_SETUP.md)

