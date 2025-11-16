# Supabase Service Functions Audit

**Date:** November 15, 2025  
**Status:** ✅ Ad generation now saves to database

## Summary

This audit reviews all Supabase service functions to identify which are being used and which are unused.

### Key Findings

- **Total Functions:** 43
- **Used Functions:** 15 (35%)
- **Unused Functions:** 28 (65%)
- **Fixed Issues:** 1 (ad generation not saving to database)

---

## 1. Restaurant Service (`restaurantService.ts`)

### ✅ Used (2/5)
- `fetchRestaurants()` - Called by `useSupabaseData`
- `fetchRestaurantById(id)` - Called by `useSupabaseData`

### ❌ Unused (3/5)
- `createRestaurant(restaurant)` - **NOT USED**
- `updateRestaurant(id, updates)` - **NOT USED**
- `deleteRestaurant(id)` - **NOT USED**

**Recommendation:** These CRUD operations should be wrapped in a `useSupabaseRestaurants` hook if restaurant management features are needed.

---

## 2. Location Service (`locationService.ts`)

### ✅ Used (1/6)
- `fetchLocationsByRestaurant(storeBrandId)` - Called by `useSupabaseData`

### ❌ Unused (5/6)
- `fetchLocations()` - **NOT USED**
- `fetchLocationById(id)` - **NOT USED**
- `createLocation(location)` - **NOT USED**
- `updateLocation(id, updates)` - **NOT USED**
- `deleteLocation(id)` - **NOT USED**

**Recommendation:** Create `useSupabaseLocations` hook for location management features.

---

## 3. Product Service (`productService.ts`)

### ✅ Used (4/6)
- `fetchProductsByRestaurant(storeBrandId)` - Called by `useSupabaseData`
- `createProduct(product)` - Called by `useSupabaseProducts`
- `updateProduct(id, updates)` - Called by `useSupabaseProducts`
- `deleteProduct(id)` - Called by `useSupabaseProducts`

### ❌ Unused (2/6)
- `fetchProducts()` - **NOT USED** (redundant with fetchProductsByRestaurant)
- `fetchProductById(id)` - **NOT USED**

**Recommendation:** `fetchProductById` could be useful for deep-linking. `fetchProducts` may be redundant.

---

## 4. Product Asset Service (`productAssetService.ts`)

### ✅ Used (2/5)
- `uploadAssetToStorage(file, restaurantSlug)` - Called by `useSupabaseProducts`
- `createProductAsset(asset)` - Called by `useSupabaseProducts`

### ❌ Unused (3/5)
- `fetchAssetsByProduct(productId)` - **NOT USED** (assets loaded with products)
- `updateProductAsset(id, updates)` - **NOT USED**
- `deleteProductAsset(id)` - **NOT USED**

**Recommendation:** Asset update/delete should be added to `useSupabaseProducts` hook for asset management.

---

## 5. Ad Variant Service (`adVariantService.ts`)

### ✅ Used (5/8)
- `fetchAdVariantsByRestaurant(storeBrandId)` - Called by `useSupabaseData`
- `createAdVariant(variant)` - Called by `useSupabaseAdVariants` ✅ **NOW USED**
- `updateAdVariant(id, updates)` - Called by `useSupabaseAdVariants`
- `updateAdVariantStatus(id, status)` - Called by `useSupabaseAdVariants`
- `deleteAdVariant(id)` - Called by `useSupabaseAdVariants`

### ❌ Unused (3/8)
- `fetchAdVariants()` - **NOT USED** (redundant with fetchAdVariantsByRestaurant)
- `fetchAdVariantsByProduct(productId)` - **NOT USED**
- `fetchAdVariantById(id)` - **NOT USED**

**Recommendation:** `fetchAdVariantsByProduct` could be useful for product-specific ad management. Others may be redundant.

---

## 6. Nearby Events Service (`nearbyEventsService.ts`)

### ✅ Used (1/6)
- `fetchNearbyEvents()` - Called by `useSupabaseData`

### ❌ Unused (5/6)
- `fetchEventsByLocation(lat, lng, radiusMiles)` - **NOT USED**
- `fetchEventById(id)` - **NOT USED**
- `createNearbyEvent(event)` - **NOT USED**
- `updateNearbyEvent(id, updates)` - **NOT USED**
- `deleteNearbyEvent(id)` - **NOT USED**

**Recommendation:** Create `useSupabaseEvents` hook if event management features are needed.

---

## 7. Deployment Service (`deploymentService.ts`)

### ✅ Used (1/8)
- `fetchDeployments()` - Called by `useSupabaseData`

### ❌ Unused (7/8)
- `fetchDeploymentsByLocation(locationId)` - **NOT USED**
- `fetchActiveDeployments()` - **NOT USED**
- `fetchDeploymentsByAdVariant(adVariantId)` - **NOT USED**
- `createDeployment(deployment)` - **NOT USED**
- `undeployDeployment(id)` - **NOT USED**
- `updateDeploymentPerformance(id, performance)` - **NOT USED**
- `deleteDeployment(id)` - **NOT USED**

**Recommendation:** Create `useSupabaseDeployments` hook for deployment management features. These will be critical for the Raspberry Pi integration.

---

## Issues Fixed

### 1. ✅ Ad Generation Not Saving to Database

**Problem:** In `VariantManager.tsx`, generated ads were only saved to local state with client-side IDs, not persisted to database.

**Solution:** 
- Updated `VariantManager` to use `useSupabaseAdVariants` hook
- Changed `handleVariantsCreated` to call `addVariant()` for each generated variant
- Now properly saves all generated ads to Supabase with server-generated UUIDs

**Files Modified:**
- `/src/pages/VariantManager.tsx`

---

## Recommendations

### Short Term
1. ✅ **FIXED:** Wire up ad generation to database
2. Keep unused functions for now - they provide complete CRUD operations
3. Document which functions are intentionally unused vs future features

### Medium Term
1. Create missing hooks for unused services:
   - `useSupabaseRestaurants` - for restaurant management
   - `useSupabaseLocations` - for location management  
   - `useSupabaseEvents` - for event management
   - `useSupabaseDeployments` - for deployment management
2. Remove truly redundant functions (e.g., `fetchAdVariants()`)

### Long Term
1. Add integration tests for all service functions
2. Implement proper error boundaries
3. Add loading states for all mutations

---

## Architecture Pattern

All Supabase services follow a consistent pattern:

```typescript
// Service Layer (src/services/supabase/*.ts)
export async function createEntity(data): Promise<Entity> {
  // Direct Supabase calls
}

// Hook Layer (src/hooks/useSupabase*.ts)  
export function useSupabaseEntities() {
  // Wraps service calls with:
  // - State management (Jotai atoms)
  // - Toast notifications
  // - Error handling
  return { addEntity, updateEntity, deleteEntity }
}

// Component Layer (src/pages/*.tsx)
export function Page() {
  const { addEntity } = useSupabaseEntities()
  // Use hook methods
}
```

This 3-layer architecture keeps concerns separated and makes the codebase maintainable.

