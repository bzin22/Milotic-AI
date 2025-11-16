## Supabase Backend Integration – High-Level Review (GPT-5.1)

### 1. Current State After Commit `f5ed466`

**Schema and types**
- Supabase migrations now define a full backend for:
  - Core entities: `users`, `restaurants`, `locations`, `products`, `product_assets`, `ad_variants`, `nearby_events`, `location_deployments`.
  - Device analytics: `devices`, `engagement_events`, `device_ads`, `ad_stats` (materialized view), `device_stats` (view).
- `src/integrations/supabase/types.ts` accurately reflects this schema and is used to type services.

**Supabase client**
- `src/integrations/supabase/client.ts` creates a typed client with:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY` (this name currently diverges from the docs, see gaps).

**Data loading into the dashboard**
- `useSupabaseData` (`src/hooks/useSupabaseData.ts`) is the main initializer:
  - Loads all active restaurants (`restaurantService`).
  - Selects a target restaurant (either passed `storeBrandId` or the first active restaurant).
  - Loads:
    - Locations via `locationService.fetchLocationsByRestaurant`.
    - Products (+ assets) via `productService.fetchProductsByRestaurant`.
    - Ad variants via `adVariantService.fetchAdVariantsByRestaurant`.
    - Nearby events via `nearbyEventsService.fetchNearbyEvents`.
    - Location deployments via `deploymentService.fetchDeployments`.
  - Populates atoms: `currentUserAtom` (synthetic owner user), `currentRestaurantAtom`, `allRestaurantsAtom`, `allLocationsAtom`, `selectedLocationAtom`, `productsAtom`, `productAssetsAtom`, `adVariantsAtom`, `nearbyEventsAtom`, `locationDeploymentsAtom`.
  - Tracks load state via `isLoadingDataAtom`, `dataErrorAtom`, `dataLoadedAtom`.
- `useInitializeLocationData` is now a thin wrapper around `useSupabaseData` and is called by:
  - `AdminDashboard`, `AssetLibrary`, `VariantManager`, `Analytics`, `LocationsMap`, `LocationDashboard`.
  - Result: core dashboards now boot off Supabase instead of in-memory mock files.

**CRUD services**
- Implemented and used by hooks:
  - `restaurantService.ts` – fetch/create/update/delete restaurants.
  - `locationService.ts` – fetch by restaurant/id, create/update/delete.
  - `productService.ts` – fetch all/by restaurant/id, create/update/delete, maps `product_assets` into `Product.assets`.
  - `productAssetService.ts` – CRUD for `product_assets` + `uploadAssetToStorage` into `product-assets` bucket.
  - `adVariantService.ts` – CRUD for `ad_variants`, including typed `triggers` and `performance`.
  - `nearbyEventsService.ts` – CRUD for `nearby_events` plus geo-distance filtering.
  - `deploymentService.ts` – CRUD for `location_deployments` and performance updates.

**Supabase-backed hooks**
- `useSupabaseProducts`:
  - Uses `productsAtom`, `productAssetsAtom`, `selectedProductAtom`, `currentRestaurantAtom`.
  - Provides `addProduct`, `updateProduct`, `deleteProduct`, `toggleStock`, `uploadProductImage`, plus helper getters/selectors.
- `useSupabaseAdVariants`:
  - Uses `adVariantsAtom`, `currentLiveAdAtom`.
  - Provides `addVariant`, `updateVariant`, `deleteVariant`, `publishVariant`, `rejectVariant`, `setVariantLive`, `updateVariantStatus`, `updateVariantPriority`, `reorderVariants`, and getters.

**Mock data & seeding**
- Rich mock datasets still exist (`mockLocationData.ts`, `springboneMockData.ts`, etc.).
- `normalizeMockDataSet` (`mockDataNormalizer.ts`) normalizes legacy mock shapes into `DashboardDataSet` and validates them via `zod` schemas in `types/schemas.ts`.
- `scripts/uploadImagesToSupabase.ts`:
  - Uploads `/public/assets/**` images into the `product-assets` bucket.
  - Produces `image-url-mapping.json` to map local paths to public Supabase URLs.
- `scripts/seedSupabase.ts`:
  - Uses service-role Supabase client.
  - Clears existing app data for core tables.
  - Normalizes the Blue Bottle and Springbone TS mock datasets (and optionally CAVA/Naya JSON) into `DashboardDataSet`.
  - Inserts users, restaurants, locations, products, product_assets, nearby_events, ad_variants, and location_deployments.
- `SUPABASE_SETUP.md` documents:
  - Applying migrations.
  - Setting env vars.
  - Creating the `product-assets` bucket.
  - Running `upload:images` and `seed:supabase`.

**Front-end behavior using Supabase**
- Admin pages (`AdminDashboard`, `AssetLibrary`, `VariantManager`, `Analytics`, `LocationsMap`, `LocationDashboard`) now:
  - Call `useInitializeLocationData()` on mount.
  - Use selectors/atoms (`currentRestaurantLocationsAtom`, `locationDeploymentsAtom`, `productsAtom`, `adVariantsAtom`, etc.) that are filled from Supabase.
- `AdminDashboard` uses `isLoadingDataAtom` and `dataErrorAtom` to show a loading spinner or error state during/after data load.
- Restaurant switching goes through `RestaurantSelector`, which:
  - Uses `allRestaurantsAtom` and `currentRestaurantAtom`.
  - Reloads the page on restaurant change (brute-force but functional).

---

### 2. Decisions & Constraints

- **No in-app mock mode**:
  - The app should not support a runtime toggle between mock and Supabase data.
  - Mock data is acceptable exclusively as input for seeding, not as a production runtime source.
- **Devices must be Supabase-backed**:
  - All device management, sign-face assignment, and live stats should persist to and read from Supabase tables/views (`devices`, `device_ads`, `engagement_events`, `device_stats`).
  - Local-only or stubbed behavior for devices is not acceptable for the long term.

---

### 3. Gaps and Issues Identified

#### 3.1 Env var mismatch for Supabase client

- **Client code**:
  - `src/integrations/supabase/client.ts` uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **Docs / seeding scripts**:
  - `SUPABASE_SETUP.md` and the Node scripts expect `VITE_SUPABASE_URL` and `VITE_SUPABASE_SERVICE_ROLE_KEY`, and describe `VITE_SUPABASE_ANON_KEY` in prose.
- **Implication**:
  - If a developer follows the docs literally, the frontend client may fail to initialize if `VITE_SUPABASE_PUBLISHABLE_KEY` isn’t set.

**Action**: Pick a single canonical env var name for the anon/publishable key and align both the client and documentation. E.g.:
- Either **rename in code** to `VITE_SUPABASE_ANON_KEY`, or
-,better for clarity, update docs to refer to `VITE_SUPABASE_PUBLISHABLE_KEY` as the anon/publishable key.

#### 3.2 Removed `supabaseModeAtom` but leftover usage

- `src/store/atoms.ts` no longer exports `supabaseModeAtom`.
- `src/hooks/useDevices.ts` still imports and uses `supabaseModeAtom` to branch between “mock” and “Supabase” modes, but the mock arrays (`mockDevices`, `mockDeviceStats`, `mockEngagementEvents`) are empty placeholders.

**Implication**:
- TypeScript compilation will fail due to missing import.
- Even if fixed superficially, device behavior is effectively no-op without real Supabase integration.

**Decision**:
- Do not reintroduce `supabaseModeAtom` or any mock-mode toggle.
- Instead, refactor `useDevices` and `useDeviceEvents` to be Supabase-only.

#### 3.3 Device management and live stats are still stubbed

**File: `src/hooks/useDevices.ts`**
- Uses placeholder async functions:
  - `fetchDevices`, `fetchDeviceStats`, `fetchDeviceEvents`.
  - `registerDeviceAPI`, `updateDeviceAPI`, `deleteDeviceAPI`, `assignAdToDeviceAPI`.
  - `subscribeToDevices`, `subscribeToDeviceEvents`.
- Uses empty arrays for `mockDevices`, `mockDeviceStats`, `mockEngagementEvents`.
- No actual Supabase calls are made; atoms remain empty.

**File: `src/pages/DeviceManager.tsx`**
- Defines its own local `useDevices` stub instead of using `src/hooks/useDevices.ts`.
- Derives fake stats inline rather than from `device_stats`.

**File: `src/pages/DeviceDetail.tsx`**
- Declares a local stub `useDeviceEvents` that always returns an empty `events` array and no Supabase integration.

**File: `src/pages/LiveStats.tsx`**
- Declares another stub `useDevices` to load devices and stats, and:
  - Uses entirely mocked chart data for the time-series.
  - Computes aggregate metrics from zeroed stats.

**Implication**:
- All device-related UIs (list, detail, live stats) are disconnected from Supabase despite the schema being ready.
- Sign-faces and kiosk modes (see below) depend on populated `devicesAtom`, `deviceStatsAtom`, `engagementEventsAtom`, but those are never filled from the backend.

#### 3.4 Sign-face management is local-only (no persistence)

**File: `src/hooks/useSignFaces.ts`**
- `loadDevices`:
  - Intended to fetch `devices` filtered by `location_id` from Supabase.
  - Currently just logs and leaves `devicesAtom` unchanged.
- `loadDeviceAds`:
  - Intended to fetch `device_ads` joined to `devices`.
  - Currently just logs and leaves `deviceAdAssignmentsAtom` unchanged.
- `deployAdToFace`:
  - Only updates `deviceAdAssignmentsAtom` in memory, creating a new `DeviceAdAssignment` with a random ID.
  - Does not write to `device_ads` table; uniqueness constraint on `(device_id, face, is_current)` is enforced solely at the DB layer and never invoked.
- `undeployAdFromFace`:
  - Flips `isCurrent` locally, no Supabase update.
- `updateSignInfo`:
  - Updates `devicesAtom` only, no update to `devices` table.

**File: `src/components/SignFaceManager.tsx`**
- Relies on selectors like `signFacesAtLocationAtom`, which in turn rely on:
  - `devicesAtom` and `deviceAdAssignmentsAtom` being populated (which they are not from Supabase today).

**File: `src/components/AdDeploymentModal.tsx`**
- Uses `useSignFaces().deployAdToFace` to assign ads to sign faces.
- Because the hook is local-only, deployments are not persisted across refresh.

**Implication**:
- The “dual-faced sign” UI is effectively a frontend simulation with no persistent state.
- This directly conflicts with the requirement that devices be Supabase-backed.

#### 3.5 Kiosk ad display is not device-aware and not Supabase-backed

**File: `src/pages/AdDisplay.tsx`**
- Route: `/display/:deviceId`.
- Behavior:
  - Ignores the `deviceId` parameter.
  - Simply picks the first `AdVariant` from `adVariantsAtom` and renders it full-screen.
  - Comments note a future plan to query `device_ads` and use Supabase Realtime, but this is currently commented out.

**Implication**:
- Device-specific ad assignment (`device_ads`) is not honored.
- Kiosks cannot be controlled from the dashboard in a persistent way.

#### 3.6 Product and ad-variant creation/edit flows are local-only

**Products**
- `AssetLibrary.tsx`:
  - On multi-image upload:
    - Reads image files into base64 `data:` URLs via `FileReader`.
    - Constructs a `Product` with an ad-hoc `id` (`prod-${Date.now()}-...`) and inline `assets`.
    - Pushes the product into `productsAtom` only.
  - No call to `useSupabaseProducts.addProduct` or `uploadProductImage` / `createProductAsset`.
- `ProductEditModal.tsx`:
  - Uses `setProducts` to mutate `productsAtom` directly for edits and asset changes.
  - No `updateProduct` or asset update calls; Supabase never sees these changes.

**Ad variants**
- `VariantManager.tsx`:
  - `handleVariantsCreated`:
    - Receives `Omit<AdVariant, 'id' | 'createdAt'>[]` from `VariantOptionsModal`.
    - Generates local IDs and `createdAt` timestamps.
    - Prepends the new variants into `adVariantsAtom`.
  - No call into `useSupabaseAdVariants.addVariant` or the Supabase ad-variant service.

**Implication**:
- The primary content authoring flows for products and ads write only to client state; they do not persist to Supabase.
- On reload, any newly generated ads or locally created products disappear, since `useSupabaseData` reloads from Supabase.

#### 3.7 Tests depend on a deleted mock manager

- `tests/mockData.test.ts` imports from `src/utils/dataThemeManager`, which was deleted in `f5ed466`.
- This test validates normalization of theme-based mock datasets (bluebottle, cava, etc.), which is now partially covered by seeding logic.

**Implication**:
- Running `vitest` will fail with a module-not-found error for `dataThemeManager`.

#### 3.8 Mixed mock vs Supabase behaviors in runtime

- Core dashboard views are Supabase-backed.
- Context simulation (`contextSimulator.ts` + `useContextSimulation`) still generates mock weather/events and writes to `currentContextAtom`. This is acceptable as “simulated context” and doesn’t conflict with the “no mock mode” decision, as long as business data (restaurants, locations, ads, devices) is from Supabase.
- However, device and content authoring flows are local-only, creating a split-brain between persisted Supabase data and in-memory state.

---

### 4. Recommended Architecture Going Forward

Given the decisions (no in-app mock mode, devices must be Supabase-backed), the target architecture is:

- **Supabase as single source of truth** for:
  - Restaurants, locations.
  - Products, product assets.
  - Ad variants and deployments.
  - Devices, device ads, and engagement events.
- **Mock data only for seeding**:
  - All mock TS/JSON used only in `scripts/seedSupabase.ts` (and optionally dev-only tests), not in runtime code paths.
- **Frontend pattern**:
  - Read: `useSupabaseData` + selector atoms.
  - Write: dedicated Supabase-backed hooks (`useSupabaseProducts`, `useSupabaseAdVariants`, `useDevices`/`useSignFaces`, etc.), never direct atom mutation for persistent entities.

---

### 5. Concrete Work Plan (High-Level)

#### 5.1 Env var alignment

- Choose canonical env var names:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`, but one name only).
  - `VITE_SUPABASE_SERVICE_ROLE_KEY` for Node/CLI scripts only (never in browser).
- Update:
  - `src/integrations/supabase/client.ts`.
  - `SUPABASE_SETUP.md`.
  - Any local `.env.local` examples.

#### 5.2 Supabase-backed devices and live stats

**New backend service modules**
- Add `src/services/supabase/deviceService.ts`:
  - `fetchDevices(storeBrandId?: string)`.
  - `fetchDevicesByLocation(locationId: string)`.
  - `createDevice(device: Partial<Device>)`.
  - `updateDevice(id: string, updates: Partial<Device>)`.
  - `deleteDevice(id: string)`.
  - Maps Supabase `devices` rows ↔ `Device` type.
- Add `src/services/supabase/deviceAdsService.ts`:
  - `fetchDeviceAdsByLocation(locationId: string)`.
  - `fetchCurrentAdsByDevice(deviceId: string)`.
  - `assignAdToDeviceFace(deviceId: string, adVariantId: string, face: 'leader' | 'follower')`.
  - `unsetAdForDeviceFace(deviceId: string, face: 'leader' | 'follower')`.
  - Uses `device_ads` table and respects the `ensure_single_current_ad` trigger.
- Add `src/services/supabase/engagementEventsService.ts`:
  - `fetchRecentEvents(deviceId: string, limit: number)`.
  - Optional: helper to append events (if the Pi ever writes through this client).
- Add `src/services/supabase/deviceStatsService.ts` (optional thin wrapper):
  - `fetchDeviceStats(storeBrandId?: string)`, mapping `device_stats` view rows to `DeviceStats`.

**Refactor `useDevices` to Supabase-only**
- In `src/hooks/useDevices.ts`:
  - Replace placeholder API functions with calls to `deviceService` and `deviceStatsService`.
  - Remove references to `supabaseModeAtom` and local mock arrays.
  - Ensure:
    - `loadDevices` sets `devicesAtom` from Supabase.
    - `loadStats` sets `deviceStatsAtom` from `device_stats`.
    - `registerDevice`, `updateDevice`, `deleteDevice`, `assignAdToDevice` all call the new services and keep atoms in sync.
- For `useDeviceEvents`:
  - Call `engagementEventsService.fetchRecentEvents(deviceId)` in `loadEvents` and write into `engagementEventsAtom`.
  - Optionally add a realtime listener for `engagement_events` for live updates.

**Wire Device pages to the real hook**
- `DeviceManager.tsx`:
  - Replace local stub `useDevices` with import from `src/hooks/useDevices.ts`.
  - Drive `devicesWithStats` from `devicesAtom` + `deviceStatsAtom`, or use the selectors in `store/selectors.ts` (`devicesWithStatsAtom`).
- `DeviceDetail.tsx`:
  - Replace the stub `useDeviceEvents` with the real one from `useDevices.ts`.
  - Ensure event fields (`recordedAt`, `durationMs`) match the mapped types.
- `LiveStats.tsx`:
  - Use `useDevices` to call `loadDevices` / `loadStats`.
  - Replace or augment the hard-coded chart data with aggregated values from Supabase-backed stats (or at minimum use real totals at the top and keep the chart illustrative).

#### 5.3 Persist sign faces and device-ad assignments

**Implement Supabase logic in `useSignFaces`**
- `loadDevices(locationId?: string)`:
  - Call `deviceService.fetchDevicesByLocation(locationId)` and set `devicesAtom`.
- `loadDeviceAds(locationId?: string)`:
  - Call `deviceAdsService.fetchDeviceAdsByLocation(locationId)`.
  - Map to `DeviceAdAssignment[]` and set `deviceAdAssignmentsAtom`.
- `deployAdToFace(deviceId, adVariantId, face)`:
  - Call `deviceAdsService.assignAdToDeviceFace(...)`.
  - Refresh relevant device-ads in `deviceAdAssignmentsAtom`.
- `undeployAdFromFace(deviceId, face)`:
  - Call `deviceAdsService.unsetAdForDeviceFace(...)`.
  - Refresh `deviceAdAssignmentsAtom`.
- `updateSignInfo(deviceId, updates)`:
  - Call `deviceService.updateDevice`.
  - Update `devicesAtom` accordingly.

**Leverage selectors and UI**
- Once `devicesAtom` and `deviceAdAssignmentsAtom` are Supabase-backed:
  - `signFacesAtLocationAtom` will produce correct `SignFaceDisplay` objects.
  - `SignFaceManager` and `AdDeploymentModal` will render and mutate persistent state without structural changes.

#### 5.4 Kiosk ad display: honor `device_ads`

**Update `AdDisplay.tsx`**
- On mount:
  - Resolve `deviceId` from the route.
  - Decide whether `deviceId` in the URL is:
    - The Supabase `devices.device_id` (human-facing) or
    - The internal `devices.id`.
  - Fetch:
    - Device row (`devices` table).
    - Current device-ad assignments from `device_ads` (likely both faces).
    - Associated `ad_variants` row(s).
  - Choose which face to show (e.g. always the `leader` face for now) and set `currentAd`.
- Optional:
  - Subscribe to `device_ads` changes via Supabase Realtime:
    - Filter on `device_id`.
    - On insert/update where `is_current = true`, fetch the corresponding `ad_variants` row and update `currentAd`.

#### 5.5 Supabase-backed product & ad editing flows

**Products**
- `AssetLibrary.tsx`:
  - Introduce `const { addProduct, uploadProductImage } = useSupabaseProducts()`.
  - When creating a product from uploaded images:
    - First create the product via `addProduct` (without assets).
    - For each image, call `uploadProductImage(productId, file)` which:
      - Uploads to `product-assets` bucket.
      - Inserts a `product_assets` row.
      - Updates `productAssetsAtom` and augments the product’s `assets`.
  - Remove direct generation of base64 `data:` URLs for persisted products (they can still be used transiently in the client if desired, but the source of truth should be the Supabase URL).
- `ProductEditModal.tsx`:
  - Swap direct `setProducts` mutations for calls to `updateProduct(product.id, updates)` and, for asset changes, the relevant product-asset service methods.
  - Ensure `productsAtom` and `productAssetsAtom` remain consistent by leveraging the hooks/services.

**Ad variants**
- `VariantManager.tsx`:
  - Introduce `const { addVariant } = useSupabaseAdVariants()`.
  - In `handleVariantsCreated`, instead of:
    - Generating local IDs.
    - Directly mutating `adVariantsAtom`.
  - Call `addVariant` for each variant, letting the hook/service:
    - Persist to Supabase via `createAdVariant`.
    - Update `adVariantsAtom`.
- For status/priority changes (publish, set live, reorder):
  - Ensure calls go through `useSupabaseAdVariants` methods so both Supabase and atoms stay in sync.

#### 5.6 Clean up tests and mock-related artifacts

- `tests/mockData.test.ts`:
  - Either:
    - Reintroduce a minimal `dataThemeManager` that only serves test and seeding use-cases, or
    -,more in line with the new architecture, refactor the test to:
      - Import specific mock datasets directly (`mockLocationData.ts`, `springboneMockData.ts`, etc.).
      - Call `normalizeMockDataSet` on each.
  - Alternatively, if normalization is now implicitly validated by successful seeding, you can remove the test.
- Remove any runtime references to mock datasets (beyond seeding) that are now dead code.

---

### 6. Summary

- The Supabase schema, types, and core data-loading path (`useSupabaseData`) are in good shape and already power the main dashboard views.
- The remaining work is primarily about:
  - **Eliminating local-only, mock-mode remnants** (especially for devices and content editing).
  - **Implementing real Supabase services and hooks for devices, device ads, and engagement events**.
  - **Routing all product and ad mutations through Supabase-backed hooks** instead of direct atom updates.
- Once those changes are in place, the app will operate with Supabase as the single source of truth, while mock data remains useful exclusively for database seeding and possibly a small amount of dev-only testing.


