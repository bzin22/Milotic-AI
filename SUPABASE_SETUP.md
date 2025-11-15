# Supabase Setup Instructions

## Step 1: Apply Migrations

The migrations have been created in `supabase/migrations/`. To apply them to your Supabase project:

### Option A: Using Supabase Dashboard (Recommended)
1. Go to https://supabase.com/dashboard/project/wmthxjlofbomzmjcwhan/editor
2. Open the SQL Editor
3. Copy and paste each migration file in order (006 through 014)
4. Execute each migration

### Option B: Using Supabase CLI
1. Log in to Supabase CLI: `supabase login`
2. Link your project: `supabase link --project-ref wmthxjlofbomzmjcwhan`
3. Push migrations: `supabase db push`

## Step 2: Set Up Environment Variables

Create a `.env.local` file in the project root with:

```
VITE_SUPABASE_URL=https://wmthxjlofbomzmjcwhan.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

Get your keys from: https://supabase.com/dashboard/project/wmthxjlofbomzmjcwhan/settings/api

## Step 3: Create Storage Bucket

1. Go to https://supabase.com/dashboard/project/wmthxjlofbomzmjcwhan/storage/buckets
2. Create a new bucket named `product-assets`
3. Make it public
4. Add policies for public read access

## Step 4: Run Upload and Seed Scripts

After setting up the environment variables and storage bucket:

```bash
# Upload product images to Supabase Storage
npm run upload:images

# Seed the database with mock data
npm run seed:supabase
```

## Migrations Overview

- **006_users.sql** - User accounts
- **007_restaurants.sql** - Restaurant brands
- **008_locations.sql** - Physical locations
- **009_products.sql** - Menu items
- **010_product_assets.sql** - Product images
- **011_ad_variants.sql** - Ad content with triggers
- **012_nearby_events.sql** - Events affecting foot traffic
- **013_location_deployments.sql** - Ad deployment tracking
- **014_waitlist.sql** - Waitlist signups

## Database Schema

The schema includes:
- Users and Restaurants with owner relationships
- Locations linked to restaurants
- Products with multiple assets
- Ad variants with JSONB triggers and performance metrics
- Location deployments tracking where ads are shown
- Nearby events for contextual targeting
- Devices and engagement tracking (from previous migrations)

