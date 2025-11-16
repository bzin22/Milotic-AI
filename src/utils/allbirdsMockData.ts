import rawDataset from '../data/allbirdsSfMockData.json' assert { type: 'json' };
import type {
  User,
  StoreBrand,
  Location,
  Device,
  DeviceStats,
  EngagementEvent,
  WeatherCondition,
  TimeOfDay,
  AudienceType,
  EventType,
} from '../types/dashboard';

interface ProductImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

interface Product {
  id: string;
  storeBrandId: string;
  name: string;
  description: string;
  price: number;
  images: ProductImage[];
  inStock: boolean;
  createdAt: Date;
  category?: string;
  tags?: string[];
}

interface AdVariant {
  id: string;
  storeBrandId: string;
  headline: string;
  bodyText: string;
  cta: string;
  productId: string;
  imageUrl: string;
  imageDescription: string;
  backgroundColor: string;
  fontColor: string;
  triggers: {
    weather?: WeatherCondition[];
    temperatureMin?: number;
    temperatureMax?: number;
    temperature?: { min?: number; max?: number; unit?: string };
    timeOfDay?: TimeOfDay[];
    audience?: AudienceType[];
    eventType?: EventType[];
    footTraffic?: string[];
    tags?: string[];
  };
  status: string;
  metrics: {
    views: number;
    scans: number;
    conversions: number;
    dwellTime: number;
    lastUpdated: Date;
  };
  priority?: number;
  rationale?: string;
  scheduledFor?: Date;
  createdAt: Date;
}

interface LocationDeployment {
  id: string;
  locationId: string;
  adVariantId: string;
  deviceIds: string[];
  isActive: boolean;
  deployedAt: Date;
  undeployedAt?: Date;
  performanceMetrics: {
    views: number;
    scans: number;
    conversions: number;
    dwellTime: number;
    lastUpdated: Date;
  };
}

interface NearbyEvent {
  id: string;
  name: string;
  description: string;
  type: EventType;
  venue: string;
  date: Date;
  coordinates: { lat: number; lng: number };
  distance: number;
}

interface MockDataSet {
  user: User;
  storeBrand: StoreBrand;
  locations: Location[];
  nearbyEvents: NearbyEvent[];
  products: Product[];
  adVariants: AdVariant[];
  locationDeployments: LocationDeployment[];
  devices?: Device[];
  deviceAds?: DeviceAdAssignment[];
  deviceStats?: DeviceStats[];
  engagementEvents?: EngagementEvent[];
}

interface DeviceAdAssignment {
  id: string;
  deviceId: string;
  adVariantId: string;
  face: 'leader' | 'follower' | number;
  assignedAt?: Date;
  isActive?: boolean;
  undeployedAt?: Date;
}

type RawDate = string;

type RawAllbirdsData = typeof rawDataset & {
  retrievedAt?: RawDate;
};

type RawLocation = RawAllbirdsData['locations'][number];
type RawProduct = RawAllbirdsData['products'][number];

type EventTypeKeyword = {
  keyword: string;
  eventType: EventType;
};

const RESTAURANT_ID = 'storeBrand-allbirds-sf';
const OWNER_ID = 'user-owner-allbirds-sf';
const RAW_DATA = rawDataset as RawAllbirdsData;
const BASE_DATE = new Date(RAW_DATA.retrievedAt ?? '2025-11-10T17:05:00Z');

const eventTypeMappings: EventTypeKeyword[] = [
  { keyword: 'market', eventType: 'market-day' },
  { keyword: 'tour', eventType: 'festival' },
  { keyword: 'bus', eventType: 'festival' },
  { keyword: 'commuter', eventType: 'rush-hour' },
  { keyword: 'farmers', eventType: 'market-day' },
  { keyword: 'run', eventType: 'community' },
];

const defaultUser: User = {
  id: OWNER_ID,
  email: 'sf-store-ops@allbirds.com',
  name: 'Allbirds Store Ops',
  role: 'store-brand-admin',
  storeBrandId: RESTAURANT_ID,
  createdAt: BASE_DATE,
};

const defaultStoreBrand: StoreBrand = {
  id: RESTAURANT_ID,
  name: 'Allbirds SF Collective',
  brandName: RAW_DATA.brand?.name ?? 'Allbirds',
  logoUrl: RAW_DATA.brand?.logoUrl ?? '',
  ownerId: OWNER_ID,
  isActive: true,
  createdAt: BASE_DATE,
  settings: {
    primaryColor: RAW_DATA.brand?.primaryColor ?? '#101820',
    timezone: 'America/Los_Angeles',
    currency: 'USD',
  },
};

const mockLocations: Location[] = (RAW_DATA.locations ?? []).map((location: RawLocation, index) => ({
  id: location.id,
  storeBrandId: RESTAURANT_ID,
  name: location.name,
  address: `${location.address.street}, ${location.address.city}, ${location.address.state} ${location.address.postalCode}`,
  coordinates: location.coordinates,
  displayId: location.displayId ?? `ALLB-SF-${String(index + 1).padStart(2, '0')}`,
  isActive: true,
  createdAt: BASE_DATE,
}));

function determineEventType(driver?: string): EventType {
  if (!driver) return 'community';
  const lowerDriver = driver.toLowerCase();
  for (const mapping of eventTypeMappings) {
    if (lowerDriver.includes(mapping.keyword)) {
      return mapping.eventType;
    }
  }
  return 'community';
}

const nearbyEvents: NearbyEvent[] = mockLocations.map((location, index) => {
  const sourceLocation = RAW_DATA.locations?.[index];
  const driver = sourceLocation?.footTrafficDrivers?.[0];
  const neighborhoodName = sourceLocation?.neighborhood ?? sourceLocation?.name ?? location.name;
  return {
    id: `event-${location.id}`,
    name: driver ?? `${neighborhoodName} Foot Traffic`,
    type: determineEventType(driver),
    date: new Date(BASE_DATE.getTime() + index * 60 * 60 * 1000),
    venue: neighborhoodName,
    description: sourceLocation?.notes ?? 'Local activation boosting walk-ins.',
    coordinates: location.coordinates,
    distance: 0.25 + index * 0.1,
  };
});

const products: Product[] = (RAW_DATA.products ?? []).map((product: RawProduct, index) => ({
  id: product.id,
  storeBrandId: RESTAURANT_ID,
  name: product.name,
  description: product.description,
  price: product.priceUSD,
  images: [
    {
      id: `${product.id}-hero`,
      url: product.imageUrl,
      isPrimary: true,
    },
  ],
  inStock: product.status === 'InStock',
  createdAt: new Date(BASE_DATE.getTime() + index * 86400000),
  category: product.category,
  tags: product.tags,
}));

function findProduct(productId: string) {
  return products.find((product) => product.id === productId) ?? products[0];
}

type VariantBlueprint = {
  id: string;
  headline: string;
  bodyText: string;
  cta: string;
  productId: string;
  imageDescription: string;
  backgroundColor: string;
  fontColor: string;
  triggers: AdVariant['triggers'];
  status: string;
  rationale: string;
  priority: number;
};

const variantBlueprints: VariantBlueprint[] = [
  {
    id: 'variant-allbirds-tree-runner-hayes',
    headline: 'Fog-Ready Tree Runners',
    bodyText: 'Breathable eucalyptus knit built for Hayes Valley drizzle and strolls to Patricia\'s Green.',
    cta: 'Scan to see limited drops',
    productId: 'mens-tree-runner',
    imageDescription: 'Jet Black Tree Runners styled on Hayes Street tiles with morning fog.',
    backgroundColor: '#101820',
    fontColor: '#FFFFFF',
    triggers: {
      weather: ['drizzle', 'cloudy'],
      timeOfDay: ['lunch', 'afternoon'],
      audience: ['locals', 'tourists'],
    },
    status: 'live',
    rationale: 'Showcases breathable Tree Runners during SF drizzle windows.',
    priority: 10,
  },
  {
    id: 'variant-allbirds-wool-runner-commute',
    headline: 'Merino Warmth for Commutes',
    bodyText: 'Soft Wool Runners keep Caltrain commuters cozy without overheating.',
    cta: 'Reserve your size at Stanford pickup',
    productId: 'mens-wool-runner',
    imageDescription: 'Natural Grey Wool Runners next to a Caltrain platform bench.',
    backgroundColor: '#7D7A7A',
    fontColor: '#FFFFFF',
    triggers: {
      weather: ['foggy', 'rainy'],
      timeOfDay: ['morning'],
      audience: ['commuters', 'students'],
    },
    status: 'published',
    rationale: 'Aligns wool story with morning commuters at Stanford Shopping Center.',
    priority: 9,
  },
  {
    id: 'variant-allbirds-dasher-relay-outlet',
    headline: 'Slip-On Tree Dasher Relay',
    bodyText: 'Laceless runners at outlet-only $91 pricing—perfect for Livermore day trips.',
    cta: 'Unlock outlet pricing',
    productId: 'mens-tree-dasher-relay',
    imageDescription: 'Tree Dasher Relay displayed near Livermore Premium Outlets signage.',
    backgroundColor: '#083A44',
    fontColor: '#E6F4F1',
    triggers: {
      timeOfDay: ['afternoon', 'evening'],
      audience: ['tourists', 'shoppers'],
      eventType: ['festival'],
    },
    status: 'live',
    rationale: 'Promotes outlet hero sku with clear price callout.',
    priority: 8,
  },
  {
    id: 'variant-allbirds-trail-runner-eastbay',
    headline: 'Trail Runners for Mt. Diablo',
    bodyText: 'Grip-focused SWT built for Walnut Creek ridge trails and weekend hikes.',
    cta: 'Test the tread outside Broadway Plaza',
    productId: 'mens-trail-runner',
    imageDescription: 'Trail Runner SWT on a gravel ridge with East Bay hills in background.',
    backgroundColor: '#0F2C3A',
    fontColor: '#E0F2F1',
    triggers: {
      weather: ['sunny', 'cloudy'],
      timeOfDay: ['afternoon', 'evening'],
      audience: ['families', 'tourists', 'health-conscious'],
      eventType: ['community'],
    },
    status: 'published',
    rationale: 'Highlights outdoor utility for Walnut Creek shoppers planning hikes.',
    priority: 9,
  },
  {
    id: 'variant-allbirds-tree-lounger-travel',
    headline: 'Slip-On Tree Loungers',
    bodyText: 'Airport-friendly slip-ons that handle SFO security and city walks.',
    cta: 'Pre-order for pickup before your flight',
    productId: 'mens-tree-lounger',
    imageDescription: 'Tree Loungers next to carry-on luggage under sunshine.',
    backgroundColor: '#F6F6F1',
    fontColor: '#101820',
    triggers: {
      timeOfDay: ['morning', 'afternoon'],
      audience: ['tourists', 'commuters'],
    },
    status: 'draft',
    rationale: 'Supports travel stories for Hayes + Stanford stores near transit lines.',
    priority: 7,
  },
];

const adVariants: AdVariant[] = variantBlueprints.map((variant, index) => {
  const product = findProduct(variant.productId);
  return {
    id: variant.id,
    storeBrandId: RESTAURANT_ID,
    headline: variant.headline,
    bodyText: variant.bodyText,
    cta: variant.cta,
    productId: product.id,
    imageUrl: product.images[0]?.url ?? '',
    imageDescription: variant.imageDescription,
    backgroundColor: variant.backgroundColor,
    fontColor: variant.fontColor,
    triggers: variant.triggers,
    status: variant.status,
    metrics: {
      views: 1200 + index * 175,
      scans: 210 + index * 24,
      conversions: 140 + index * 18,
      dwellTime: 4.5 + index * 0.2,
      lastUpdated: new Date(BASE_DATE.getTime() + index * 3600000),
    },
    priority: variant.priority,
    rationale: variant.rationale,
    createdAt: new Date(BASE_DATE.getTime() - (index + 1) * 86400000),
    scheduledFor: index % 2 === 0 ? new Date(BASE_DATE.getTime() + (index + 1) * 3600000) : undefined,
  };
});

const devices: Device[] = mockLocations.map((location, index) => ({
  id: `device-allbirds-${index + 1}`,
  deviceId: `pi5-allbirds-${index + 1}`,
  name: `${location.displayId} Sidewalk Node`,
  leaderSideName: 'Street-facing',
  followerSideName: 'Window-facing',
  locationId: location.id,
  storeBrandId: RESTAURANT_ID,
  isActive: true,
  lastHeartbeat: new Date(BASE_DATE.getTime() - index * 600000),
  config: {
    cameraIndex: 0,
    targetFps: 24,
    inputSize: 640,
    face: 'leader',
    primaryAdSlot: 'leader',
  },
  currentAdId: adVariants[index % adVariants.length].id,
  createdAt: BASE_DATE,
}));

const deviceStats: DeviceStats[] = devices.map((device, index) => ({
  deviceId: device.id,
  deviceCode: device.deviceId,
  deviceName: device.name,
  currentViewers: 2 + index,
  todayImpressions: 320 + index * 45,
  avgEngagementRate: 0.28 + index * 0.03,
  lastEventAt: new Date(BASE_DATE.getTime() - index * 300000),
  lastHeartbeat: device.lastHeartbeat,
}));

const locationDeployments: LocationDeployment[] = mockLocations.map((location, index) => {
  const adVariant = adVariants[index % adVariants.length];
  const device = devices[index];
  return {
    id: `deployment-${location.id}`,
    locationId: location.id,
    adVariantId: adVariant.id,
    deviceIds: device ? [device.id] : [],
    isActive: true,
    deployedAt: new Date(BASE_DATE.getTime() - (index + 1) * 3600000),
    performanceMetrics: {
      views: adVariant.metrics.views,
      scans: adVariant.metrics.scans,
      conversions: adVariant.metrics.conversions,
      dwellTime: adVariant.metrics.dwellTime,
      lastUpdated: adVariant.metrics.lastUpdated,
    },
  };
});

const deviceAds: DeviceAdAssignment[] = devices.map((device, index) => ({
  id: `device-ad-${device.id}`,
  deviceId: device.id,
  adVariantId: adVariants[index % adVariants.length].id,
  face: 'leader',
  assignedAt: locationDeployments[index]?.deployedAt,
  isActive: true,
}));

const dataset: MockDataSet = {
  user: defaultUser,
  storeBrand: defaultStoreBrand,
  locations: mockLocations,
  nearbyEvents,
  products,
  adVariants,
  locationDeployments,
  devices,
  deviceAds,
  deviceStats,
  engagementEvents: [],
};

export function getAllMockData(): MockDataSet {
  return dataset;
}
