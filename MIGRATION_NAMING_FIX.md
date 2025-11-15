# Migration Naming Fix

## Issue

When viewing migrations in Supabase Dashboard, they showed "Invalid Date" because the filenames didn't follow Supabase's expected naming convention.

## Root Cause

Supabase expects migration files to be named with timestamps:
- **Expected format**: `YYYYMMDDHHMMSS_description.sql`
- **What we had**: `001_init.sql`, `002_users_and_auth.sql`, etc.

## Solution

Renamed all migration files to include proper timestamps:

```
Before                          After
------                          -----
001_init.sql                 -> 20251115120000_init.sql
002_users_and_auth.sql       -> 20251115120100_users_and_auth.sql
003_restaurants.sql          -> 20251115120200_restaurants.sql
004_locations.sql            -> 20251115120300_locations.sql
005_products.sql             -> 20251115120400_products.sql
006_ad_variants.sql          -> 20251115120500_ad_variants.sql
007_devices.sql              -> 20251115120600_devices.sql
008_engagement_events.sql    -> 20251115120700_engagement_events.sql
009_deployments.sql          -> 20251115120800_deployments.sql
010_metadata.sql             -> 20251115120900_metadata.sql
011_storage.sql              -> 20251115121000_storage.sql
```

**Timestamp format**: `20251115120000` = November 15, 2025, 12:00:00
- Each migration is 1 minute apart to maintain order

## Result

✅ Migrations now show proper dates in Supabase Dashboard
✅ Order is preserved (chronological by timestamp)
✅ All migration tracking works correctly

## Apply Migrations

Now you can apply them normally:

```bash
# Reset database and apply all migrations
supabase db reset

# Or push to remote
supabase db push
```

The Supabase CLI and Dashboard will now correctly recognize and track these migrations.

