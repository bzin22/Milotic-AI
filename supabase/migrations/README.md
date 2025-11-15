# Database Migrations

Clean, consolidated migrations for the Reframe platform.

## Migration Order

1. **001_init.sql** - Core functions
2. **002_users_and_auth.sql** - Users + Auth setup (🔒 Contains auth fixes)
3. **003_restaurants.sql** - Restaurants
4. **004_locations.sql** - Physical locations
5. **005_products.sql** - Products + Assets
6. **006_ad_variants.sql** - Ad content
7. **007_devices.sql** - Raspberry Pi devices + Device ads
8. **008_engagement_events.sql** - Analytics + Stats
9. **009_deployments.sql** - Location deployments
10. **010_metadata.sql** - Nearby events, Waitlist, Style references
11. **011_storage.sql** - Storage buckets + Policies

## Key Features

### Security
- ✅ All tables have RLS enabled
- ✅ Helper functions to prevent recursive policy checks
- ✅ Proper SECURITY DEFINER usage

### Auth System
- ✅ Automatic user profile creation on signup
- ✅ Role-based access (super-admin, restaurant-admin, location-manager)
- ✅ No hanging on login/signup

### Performance
- ✅ Proper indexes on all tables
- ✅ Materialized view for ad stats
- ✅ GIN indexes for JSONB and array columns

## Apply Migrations

```bash
# Fresh database (recommended)
supabase db reset

# Or push to remote
supabase db push
```

## Create Super Admin

After first signup, promote a user to super-admin:

```sql
UPDATE users 
SET role = 'super-admin' 
WHERE email = 'your-email@example.com';
```

## See Also

- [MIGRATION_REFRESH.md](../../MIGRATION_REFRESH.md) - Detailed changelog and technical notes

