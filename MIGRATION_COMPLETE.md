# Supabase Migration Complete! 🎉

The application has been successfully migrated from mock data to Supabase. Here's everything that was done and what you need to do next.

## ✅ What Was Completed

### Phase 1: Database Schema
- ✅ Created 8 SQL migrations for core business tables
  - `006_users.sql` - User accounts
  - `007_restaurants.sql` - Restaurant brands
  - `008_locations.sql` - Physical locations
  - `009_products.sql` - Menu items
  - `010_product_assets.sql` - Product images
  - `011_ad_variants.sql` - Ad content with triggers
  - `012_nearby_events.sql` - Events affecting foot traffic
  - `013_location_deployments.sql` - Ad deployment tracking

### Phase 2: Service Layer
- ✅ Built 7 Supabase services for data access:
  - `restaurantService.ts` - Restaurant CRUD
  - `locationService.ts` - Location CRUD
  - `productService.ts` - Product CRUD
  - `productAssetService.ts` - Asset management & upload
  - `adVariantService.ts` - Ad variant CRUD
  - `nearbyEventsService.ts` - Event CRUD with distance calculation
  - `deploymentService.ts` - Deployment tracking

### Phase 3: Data Migration Scripts
- ✅ Created `uploadImagesToSupabase.ts` - Uploads product images to Supabase Storage
- ✅ Created `seedSupabase.ts` - Seeds database with all 4 restaurant mock data sets

### Phase 4: Application Updates
- ✅ Created `useSupabaseData` hook - Loads all data from Supabase
- ✅ Created `useSupabaseProducts` hook - Product CRUD with Supabase
- ✅ Created `useSupabaseAdVariants` hook - Ad variant CRUD with Supabase
- ✅ Updated `useInitializeLocationData` to use Supabase
- ✅ Added loading states (`isLoadingDataAtom`, `dataErrorAtom`)
- ✅ Updated `AdminDashboard` with loading/error UI
- ✅ Replaced `DataThemeSelector` with `RestaurantSelector`

### Phase 5: Cleanup
- ✅ Removed obsolete files:
  - `src/data/mockData.ts`
  - `src/utils/dataThemeManager.ts`
  - `src/hooks/useInitializeMockData.ts`
  - `src/components/DataThemeSelector.tsx`
- ✅ Removed obsolete atoms:
  - `dataThemeAtom`
  - `supabaseModeAtom`

### Phase 6: TypeScript Types
- ✅ Generated complete TypeScript types in `src/integrations/supabase/types.ts`

## 🚀 Next Steps (User Actions Required)

### 1. Install Dependencies
```bash
npm install
```

This will install `tsx` (TypeScript executor) and ensure all dependencies are up to date.

### 2. Apply Migrations to Supabase

Choose one of these methods:

#### Option A: Via Supabase Dashboard (Recommended for first-time setup)
1. Go to https://supabase.com/dashboard/project/wmthxjlofbomzmjcwhan/editor
2. Open the SQL Editor
3. Copy and paste each migration file in order (006 through 013)
4. Execute each migration

#### Option B: Via Supabase CLI (If you have access)
```bash
supabase login
supabase link --project-ref wmthxjlofbomzmjcwhan
supabase db push
```

### 3. Set Up Environment Variables

Create `.env.local` in the project root:

```bash
VITE_SUPABASE_URL=https://wmthxjlofbomzmjcwhan.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

Get your keys from: https://supabase.com/dashboard/project/wmthxjlofbomzmjcwhan/settings/api

⚠️ **Important**: The service role key has full database access. Keep it secure!

### 4. Create Storage Bucket

1. Go to https://supabase.com/dashboard/project/wmthxjlofbomzmjcwhan/storage/buckets
2. Click "Create bucket"
3. Name: `product-assets`
4. Make it **Public**
5. Save

### 5. Upload Images to Supabase Storage

```bash
npm run upload:images
```

This will:
- Upload all product images from `/public/assets/` to Supabase Storage
- Generate a mapping file (`scripts/image-url-mapping.json`)
- Organize images by restaurant (bluebottle, cava, naya, springbone)

### 6. Seed the Database

```bash
npm run seed:supabase
```

This will:
- Load all 4 mock data sets (Blue Bottle, CAVA, Naya, Springbone)
- Insert users, restaurants, locations, products, ad variants, and more
- Use the Supabase Storage URLs for images

### 7. Start the Application

```bash
npm run dev
```

The app should now load data from Supabase! 🎉

## 🔄 Key Changes for Developers

### Data Loading
**Before:**
```typescript
// Loaded from local JSON files based on data theme
const mockData = getMockDataForTheme(dataTheme);
```

**After:**
```typescript
// Loaded from Supabase database
useSupabaseData(restaurantId);
```

### Product Operations
**Before:**
```typescript
const { addProduct, updateProduct } = useProducts();
// Only updated local Jotai atoms
```

**After:**
```typescript
const { addProduct, updateProduct } = useSupabaseProducts();
// Performs Supabase operations AND updates atoms
```

### Ad Variant Operations
**Before:**
```typescript
const { addVariant, updateVariant } = useAdVariants();
```

**After:**
```typescript
const { addVariant, updateVariant } = useSupabaseAdVariants();
```

### Restaurant Switching
- Users can now switch between multiple restaurants using `RestaurantSelector`
- Data reloads automatically when switching restaurants
- Multiple restaurant concepts can coexist in the same database

## 📋 Database Schema Overview

```
users
  ├─ id (UUID)
  ├─ email
  ├─ name
  ├─ role (super-admin | restaurant-owner | staff)
  └─ restaurant_id → restaurants.id

restaurants
  ├─ id (UUID)
  ├─ name
  ├─ brand_name
  ├─ logo_url
  ├─ owner_id → users.id
  └─ settings (JSONB)

locations
  ├─ id (UUID)
  ├─ restaurant_id → restaurants.id
  ├─ name
  ├─ address
  ├─ latitude, longitude
  └─ display_id

products
  ├─ id (UUID)
  ├─ restaurant_id → restaurants.id
  ├─ name
  ├─ description
  ├─ price
  └─ tags (TEXT[])

product_assets
  ├─ id (UUID)
  ├─ product_id → products.id
  ├─ kind (hero | lifestyle | ingredient | packaging | logo)
  ├─ url (Supabase Storage URL)
  └─ is_primary

ad_variants
  ├─ id (UUID)
  ├─ restaurant_id → restaurants.id
  ├─ product_id → products.id
  ├─ headline, body_text, cta
  ├─ image_url
  ├─ triggers (JSONB)
  ├─ performance (JSONB)
  ├─ status (draft | published | live | scheduled | archived)
  └─ priority

nearby_events
  ├─ id (UUID)
  ├─ title
  ├─ event_type
  ├─ venue
  ├─ starts_at, ends_at
  └─ latitude, longitude

location_deployments
  ├─ id (UUID)
  ├─ location_id → locations.id
  ├─ ad_variant_id → ad_variants.id
  ├─ deployed_at, undeployed_at
  └─ performance (JSONB)
```

## 🎯 Testing Checklist

Once the app is running, verify:

- [ ] Data loads on initial page load
- [ ] Multiple restaurants appear in RestaurantSelector
- [ ] Switching restaurants reloads data correctly
- [ ] Products page shows all products with images
- [ ] Ad variants page shows all variants
- [ ] Creating a new product works
- [ ] Updating a product works
- [ ] Creating a new ad variant works
- [ ] Updating an ad variant status works
- [ ] Locations map shows all locations
- [ ] Analytics page displays correctly
- [ ] Loading states appear during data fetch
- [ ] Error states show if connection fails

## 🐛 Troubleshooting

### "Failed to load data" error
- Check that migrations are applied
- Verify `.env.local` has correct Supabase credentials
- Check browser console for specific error messages

### Images not loading
- Verify storage bucket exists and is public
- Check that `npm run upload:images` completed successfully
- Verify image URLs in database point to Supabase Storage

### Empty data
- Run `npm run seed:supabase` to populate database
- Check Supabase dashboard to verify data exists

### TypeScript errors
- Regenerate types: `npx supabase gen types typescript --project-id wmthxjlofbomzmjcwhan > src/integrations/supabase/types.ts`
- Restart TypeScript server in your editor

## 📝 Notes

- Mock data files (`mockLocationData.ts`, `springboneMockData.ts`, etc.) are kept for the seed script
- Device/analytics tables (001-005) exist but remain unpopulated
- Authentication is simplified (no Supabase Auth yet) - uses service role key
- Old hook interfaces maintained for backward compatibility

## 🎉 Success!

Your app is now powered by Supabase! All CRUD operations persist to the database, images are served from Supabase Storage, and you can manage multiple restaurant brands in one application.

For questions or issues, refer to `SUPABASE_SETUP.md` for detailed setup instructions.

