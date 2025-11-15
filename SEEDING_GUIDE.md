# Database Seeding Guide

This guide explains how to populate your Supabase database with mock data for all supported restaurants.

## Supported Restaurants

The seeding scripts support the following restaurant brands:

- **Blue Bottle Coffee** (bluebottle)
- **Springbone Kitchen** (springbone)
- **CAVA** (cava)
- **Naya** (naya)
- **Peet's Coffee** (peets)
- **Souvla** (souvla)
- **Allbirds** (allbirds)

## Prerequisites

1. **Environment Variables**: Ensure your `.env.local` file contains:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

2. **Database Migrations**: Apply all migrations first:
   ```bash
   # If using Supabase CLI
   supabase db push
   ```

3. **Mock Data Files**: Ensure all mock data files exist in `src/data/`:
   - `cavaMockData.json`
   - `nayaMockData.json`
   - `peetsMockData.json`
   - `souvlaMockData.json`
   - `allbirdsSfMockData.json`
   - Plus TypeScript files for Blue Bottle and Springbone

## Seeding Process

### Step 1: Upload Images

Upload all product images from `public/assets/` to Supabase Storage:

```bash
npm run upload:images
```

**Features:**
- Handles all restaurant folders automatically
- Uses upsert mode (safe to re-run)
- Creates `scripts/image-url-mapping.json` with URL mappings
- Creates a public `product-assets` bucket if it doesn't exist

### Step 2: Seed Database

Populate the database with mock data:

```bash
# Idempotent mode (default) - skips existing restaurants
npm run seed:supabase

# Clear mode - removes all existing data first
npm run seed:supabase -- --clear
```

**Idempotent Mode (Default):**
- Checks if restaurants already exist (by user email and brand name)
- Skips restaurants that are already in the database
- Safe to run multiple times
- Won't create duplicates

**Clear Mode:**
- Deletes all existing data from all database tables
- Seeds fresh data for all restaurants
- Use when you want a complete reset
- ⚠️ **Note**: Does NOT delete images from Storage - they persist across runs

## What Gets Seeded

For each restaurant, the script seeds:

1. **User**: Owner account with email and credentials
2. **Restaurant**: Brand information, logo, settings
3. **Locations**: Physical store locations with addresses and coordinates
4. **Products**: Menu items with descriptions, prices, categories
5. **Product Assets**: Product images with metadata (aspect ratios, focal points)
6. **Nearby Events**: Local events near store locations
7. **Ad Variants**: Pre-generated advertisement variations
8. **Location Deployments**: Active ad deployments at locations

## Image Handling

The upload script:
- Scans all subdirectories in `public/assets/`
- Identifies restaurant by folder name (allbirds, bluebottle, cava, etc.)
- Uploads to Supabase Storage in format: `{restaurant}/{filename}`
- Updates all image references in the seed data
- Uses **upsert mode**: overwrites existing files, doesn't delete old ones
- Images persist in storage even when database is cleared with `--clear`

**To manually delete images from Storage:**
1. Go to Supabase Dashboard → Storage → `product-assets`
2. Manually delete files or the entire bucket
3. Re-run `npm run upload:images` to re-upload

## Troubleshooting

### "CAVA data not found, skipping..."
This is normal if you don't have that restaurant's mock data file. The script will continue with available data.

### "Error inserting user: duplicate key value"
If running without `--clear`, this means the restaurant already exists. This is expected in idempotent mode and will be skipped.

### Images not loading
1. Verify images uploaded successfully: `npm run upload:images`
2. Check that `scripts/image-url-mapping.json` was created
3. Ensure the `product-assets` bucket is public in Supabase Storage

### Permission errors
Ensure you're using the `VITE_SUPABASE_SERVICE_ROLE_KEY` (not the anon key) which has full permissions.

## Full Workflow Example

Starting from scratch:

```bash
# 1. Apply migrations
supabase db push

# 2. Upload all images
npm run upload:images

# 3. Seed all restaurant data
npm run seed:supabase

# 4. Start the development server
npm run dev
```

Re-seeding with new data:

```bash
# Update your mock data files, then:
npm run upload:images    # Update images if changed
npm run seed:supabase -- --clear  # Clear and re-seed everything
```

Adding a single new restaurant:

```bash
# Add the new mock data file, then:
npm run upload:images    # Upload new restaurant's images
npm run seed:supabase    # Will skip existing, add new one
```

## Script Details

### `scripts/uploadImagesToSupabase.ts`
- Handles: Image upload to Supabase Storage
- Creates: `scripts/image-url-mapping.json`
- Mode: Upsert (safe to re-run)

### `scripts/seedSupabase.ts`
- Handles: Database population
- Uses: Image mappings from upload script
- Modes: Idempotent (default) or Clear (`--clear`)
- Checks: Existing restaurants by email and brand name

## Managing User Roles

After seeding, you may want to change user roles (e.g., promote someone to super-admin).

### List All Users

```bash
npm run update:user:role -- --list
```

This shows all users with their current roles and restaurant assignments.

### Update a User's Role

```bash
# Promote to super-admin (full access)
npm run update:user:role -- user@example.com super-admin

# Change to restaurant-owner (restaurant-specific access)
npm run update:user:role -- user@example.com restaurant-owner

# Change to staff (limited access)
npm run update:user:role -- user@example.com staff
```

### Role Permissions

- **super-admin**: 
  - Access to all restaurants and locations
  - Can manage restaurants, locations, and events
  - Sees additional tabs in sidebar (Restaurants, Locations Manager, Events)

- **restaurant-owner**:
  - Access to their assigned restaurant only
  - Can manage products, ads, and view analytics
  - Standard sidebar tabs only

- **staff**:
  - Limited access to basic features
  - Read-only permissions for most data

## Database Schema

The seeding follows this hierarchy:

```
users
  └── restaurants
       ├── locations
       │    └── location_deployments
       ├── products
       │    └── product_assets
       └── ad_variants
nearby_events (independent)
```

All foreign key relationships are maintained, and IDs are properly mapped during seeding.

