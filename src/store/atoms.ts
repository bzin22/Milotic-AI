import { atom } from 'jotai';
import type {
  Product,
  ProductAsset,
  AdVariant,
  ChatMessage,
  DashboardView,
  CurrentContext,
  User,
  StoreBrand,
  Location,
  NearbyEvent,
  LocationDeployment,
  Device,
  EngagementEvent,
  DeviceStats,
  DeviceAdAssignment,
  AdVariantStatus,
  StyleReference,
} from '../types/dashboard';

// Helper to create an atom backed by localStorage
function atomWithStorage<T>(key: string, initialValue: T) {
  const getInitialValue = () => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const item = localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  };

  const baseAtom = atom(getInitialValue());
  
  return atom(
    (get) => get(baseAtom),
    (_get, set, update: T) => {
      set(baseAtom, update);
      try {
        localStorage.setItem(key, JSON.stringify(update));
      } catch {
        // Ignore localStorage errors
      }
    }
  );
}

// User and authentication (persisted to localStorage)
export const currentUserAtom = atomWithStorage<User | null>('reframe-current-user', null);

// StoreBrand management
export const allStoreBrandsAtom = atom<StoreBrand[]>([]);

// Store the selected brand ID in localStorage (exported so we can check if there's a persisted value)
export const currentStoreBrandIdAtom = atomWithStorage<string | null>('reframe-current-store-brand-id', null);

// Derive the full StoreBrand object from the ID
export const currentStoreBrandAtom = atom(
  (get) => {
    const brandId = get(currentStoreBrandIdAtom);
    const allBrands = get(allStoreBrandsAtom);
    if (!brandId) return null;
    return allBrands.find(b => b.id === brandId) || null;
  },
  (_get, set, update: StoreBrand | null) => {
    set(currentStoreBrandIdAtom, update?.id || null);
  }
);

// Location management
export const allLocationsAtom = atom<Location[]>([]);
export const selectedLocationAtom = atom<Location | null>(null);

// Nearby events
export const nearbyEventsAtom = atom<NearbyEvent[]>([]);

// Location deployments
export const locationDeploymentsAtom = atom<LocationDeployment[]>([]);

// Products management
export const productsAtom = atom<Product[]>([]);
export const productAssetsAtom = atom<ProductAsset[]>([]);
export const selectedProductAtom = atom<Product | null>(null);

// Ad variants management
export const adVariantsAtom = atom<AdVariant[]>([]);
export const currentLiveAdAtom = atom<AdVariant | null>(null);

// Style references management
export const styleReferencesAtom = atom<StyleReference[]>([]);

// Chat management
export const chatMessagesAtom = atom<ChatMessage[]>([]);
export const isChatOpenAtom = atom<boolean>(false);

// Dashboard state
export const dashboardViewAtom = atom<DashboardView>('overview');

// Current context (weather, time, etc.)
export const currentContextAtom = atom<CurrentContext>({
  locationId: null,
  capturedAt: new Date(),
  weather: 'drizzle',
  temperature: 41,
  temperatureUnit: 'fahrenheit',
  humidity: 62,
  windSpeed: 8,
  timeOfDay: 'lunch',
  audience: 'office-workers',
  footTraffic: 'high',
  nearbyEvents: [
    {
      id: 'event-union-square-market',
      title: 'Union Square Greenmarket',
      description: 'Fresh produce vendors until 4pm',
      type: 'market-day',
      venue: 'Union Square',
      startsAt: new Date(),
      endsAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
      location: { lat: 40.7359, lng: -73.9911 },
      distanceMiles: 0.1,
      source: 'manual',
    },
  ],
});

// Search and filter states
export const productSearchAtom = atom<string>('');
export const variantFilterAtom = atom<{
  status: AdVariantStatus[];
  product: string | null;
}>({
  status: [],
  product: null,
});

// Device management (Raspberry Pi integration)
export const devicesAtom = atom<Device[]>([]);
export const engagementEventsAtom = atom<EngagementEvent[]>([]);
export const deviceStatsAtom = atom<DeviceStats[]>([]);
export const selectedDeviceAtom = atom<Device | null>(null);
export const deviceAdAssignmentsAtom = atom<DeviceAdAssignment[]>([]); // Device-to-ad mappings

// API Keys (stored in localStorage)
export const geminiApiKeyAtom = atomWithStorage<string>('reframe-gemini-api-key', '');
export const openaiApiKeyAtom = atomWithStorage<string>('reframe-openai-api-key', '');
export const mapboxApiKeyAtom = atomWithStorage<string>('reframe-mapbox-api-key', '');

// Developer Mode (stored in localStorage)
export const developerModeAtom = atomWithStorage<boolean>('reframe-developer-mode', false);

// Client-side AI toggle (stored in localStorage, for super-admin only)
export const useClientSideAiAtom = atomWithStorage<boolean>('reframe-use-client-side-ai', false);
