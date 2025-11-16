import blueBottleMenu from '../data/blueBottleMenu.json' assert { type: 'json' };
import type {
  AudienceType,
  Device,
  DeviceStats,
  EngagementEvent,
  EventType,
  Location,
  LocationDeployment,
  Product,
  TimeOfDay,
  User,
  WeatherCondition,
  StoreBrand,
  AdVariant,
} from '../types/dashboard';

// Internal types for mock data (will be normalized by mockDataNormalizer)
interface ProductImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

interface DeviceAdAssignment {
  id: string;
  deviceId: string;
  adVariantId: string;
  face: 'leader' | 'follower';
  assignedAt: Date;
  isActive: boolean;
  undeployedAt?: Date;
}

interface MockDataSet {
  user: User;
  storeBrand: StoreBrand;
  locations: Location[];
  nearbyEvents: NearbyEvent[];
  products: Product[];
  adVariants: AdVariant[];
  locationDeployments: LocationDeployment[];
  devices: Device[];
  deviceAds: DeviceAdAssignment[];
  deviceStats: DeviceStats[];
  engagementEvents: EngagementEvent[];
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

interface DoorDashItem {
  id?: string;
  name: string;
  description?: string;
  price?: string;
  strikethrough_price?: string | null;
  image_url?: string | null;
  rating?: string | null;
  badges?: string[];
}

interface DoorDashCategory {
  id: string;
  name: string;
  description?: string;
  items?: DoorDashItem[];
}

interface DoorDashStore {
  id: string;
  name: string;
  description?: string;
  price_range?: string;
  address?: string;
  hero_images?: string[];
}

interface DoorDashMenu {
  store: DoorDashStore;
  categories: DoorDashCategory[];
}

const rawMenu = blueBottleMenu as DoorDashMenu;

const BASE_DATE = new Date('2025-11-10T09:00:00Z');
const RESTAURANT_ID = 'storeBrand-bluebottle-1';
const OWNER_ID = 'user-owner-bluebottle-1';
const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80';
const HERO_IMAGES = rawMenu.store?.hero_images ?? [];
const BLUE_BOTTLE_LOGO = '/assets/bluebottle/logo-blue-bottle.jpg';

const normalizeText = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const parsePrice = (rawPrice?: string): number => {
  if (!rawPrice) return 0;
  const match = rawPrice.replace(/[^\d.]/g, '');
  const value = parseFloat(match);
  return Number.isNaN(value) ? 0 : value;
};

type NormalizedMenuItem = {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  categoryName: string;
  badges?: string[];
};

const seenItems = new Map<string, NormalizedMenuItem>();

rawMenu.categories?.forEach((category) => {
  (category.items ?? []).forEach((item, idx) => {
    const itemId = item.id ?? `${category.id}-${idx}`;
    if (seenItems.has(itemId)) return;
    seenItems.set(itemId, {
      id: `bluebottle-${itemId}`,
      name: item.name,
      description: item.description,
      price: parsePrice(item.price),
      imageUrl: item.image_url ?? undefined,
      categoryName: category.name,
      badges: item.badges && item.badges.length > 0 ? item.badges : undefined,
    });
  });
});

const menuItems = Array.from(seenItems.values());

const products: Product[] = menuItems.map((item, index) => ({
  id: item.id,
  storeBrandId: RESTAURANT_ID,
  name: item.name,
  description: item.description ?? `${item.categoryName} favorite.`,
  price: item.price,
  images: [
    {
      id: `${item.id}-image`,
      url: item.imageUrl ?? HERO_IMAGES[index % HERO_IMAGES.length] ?? DEFAULT_IMAGE,
      isPrimary: true,
    },
  ] as ProductImage[],
  assets: [],
  inStock: true,
  createdAt: new Date(BASE_DATE.getTime() - index * 60 * 60 * 1000),
  category: item.categoryName,
  tags: item.badges,
}));

const productImageMap: Record<string, string[]> = Object.fromEntries(
  products.map((product) => [product.id, (product.images ?? []).map((image) => image.url)]),
);

const normalizeName = (value: string) => normalizeText(value);

const findProductByName = (name: string): Product => {
  const target = normalizeName(name);
  return (
    products.find((product) => normalizeName(product.name) === target) ??
    products.find((product) => normalizeName(product.name).includes(target)) ??
    products[0]
  );
};

const productStoreAddress =
  rawMenu.store?.address ?? '2453 Fillmore St, San Francisco, CA 94115, USA';

export const mockUser: User = {
  id: OWNER_ID,
  email: 'sf-ops@bluebottlecoffee.com',
  name: 'Blue Bottle SF Ops',
  role: 'store-brand-admin',
  storeBrandId: RESTAURANT_ID,
  createdAt: BASE_DATE,
};

export const mockStoreBrand: StoreBrand = {
  id: RESTAURANT_ID,
  name: rawMenu.store?.name ?? 'Blue Bottle Coffee',
  brandName: 'Blue Bottle Coffee',
  logoUrl: BLUE_BOTTLE_LOGO,
  ownerId: OWNER_ID,
  isActive: true,
  createdAt: BASE_DATE,
  settings: {
    primaryColor: '#0066cc',
    timezone: 'America/Los_Angeles',
    currency: 'USD',
  },
};

const locationDefinitions = [
  {
    id: 'location-bluebottle-fillmore',
    name: 'Blue Bottle Fillmore',
    address: productStoreAddress,
    coordinates: { lat: 37.7909, lng: -122.4341 },
    displayId: 'BB-SF-01',
  },
  {
    id: 'location-bluebottle-ferry',
    name: 'Blue Bottle Ferry Building',
    address: '1 Ferry Building, San Francisco, CA 94111',
    coordinates: { lat: 37.7955, lng: -122.3937 },
    displayId: 'BB-SF-02',
  },
  {
    id: 'location-bluebottle-jackson',
    name: 'Blue Bottle Jackson Square',
    address: '300 Folsom St, San Francisco, CA 94105',
    coordinates: { lat: 37.789, lng: -122.3917 },
    displayId: 'BB-SF-03',
  },
];

export const mockLocations: Location[] = locationDefinitions.map((location, index) => ({
  id: location.id,
  storeBrandId: RESTAURANT_ID,
  name: location.name,
  address: location.address,
  coordinates: location.coordinates,
  displayId: location.displayId,
  isActive: true,
  createdAt: new Date(BASE_DATE.getTime() - index * 24 * 60 * 60 * 1000),
}));

export const mockNearbyEvents: NearbyEvent[] = [
  {
    id: 'event-fillmore-jazz',
    name: 'Fillmore Jazz Festival',
    type: 'festival',
    date: new Date('2025-11-15T18:00:00-08:00'),
    venue: 'Fillmore Street',
    description: 'Live jazz and night market increasing evening foot traffic.',
    distance: 0.2,
    coordinates: { lat: 37.7915, lng: -122.4338 },
  },
  {
    id: 'event-ferry-market',
    name: 'Ferry Plaza Farmers Market',
    type: 'market-day',
    date: new Date('2025-11-16T09:00:00-08:00'),
    venue: 'Ferry Building',
    description: 'Saturday market drawing tourists and commuters to the waterfront.',
    distance: 0.1,
    coordinates: { lat: 37.7955, lng: -122.3937 },
  },
  {
    id: 'event-embarcadero-run',
    name: 'Embarcadero Run Club',
    type: 'community',
    date: new Date('2025-11-14T06:30:00-08:00'),
    venue: 'Embarcadero Center',
    description: 'Sunrise run club that ends near Jackson Square cafe.',
    distance: 0.4,
    coordinates: { lat: 37.7985, lng: -122.3982 },
  },
];

type VariantBlueprint = {
  id: string;
  headline: string;
  bodyText: string;
  cta: string;
  productName: string;
  imageDescription: string;
  backgroundColor: string;
  fontColor: string;
  triggers: {
    weather?: WeatherCondition[];
    timeOfDay?: TimeOfDay[];
    audience?: AudienceType[];
    eventType?: EventType[];
  };
  status: AdVariant['status'];
  rationale: string;
  priority: number;
};

const variantBlueprints: VariantBlueprint[] = [
  {
    id: 'variant-bluebottle-caffe-latte',
    headline: 'Fog-Ready Caffè Latte',
    bodyText: 'Hayes Valley Espresso balanced with velvety steamed milk for chilly Fillmore mornings.',
    cta: 'Order ahead',
    productName: 'Caffè Latte',
    imageDescription: 'Latte art in a Blue Bottle mug with foggy Fillmore Street backdrop.',
    backgroundColor: '#0f1c2c',
    fontColor: '#ffffff',
    triggers: {
      weather: ['foggy', 'drizzle'],
      timeOfDay: ['morning'],
      audience: ['commuters', 'locals'],
    },
    status: 'live',
    rationale: 'Push signature latte during morning commute windows.',
    priority: 10,
  },
  {
    id: 'variant-bluebottle-iced-nola',
    headline: 'Iced NOLA All Day',
    bodyText: 'Slow-steeped chicory coffee with muscovado sweetness for Ferry Building strolls.',
    cta: 'Skip the line',
    productName: 'Iced NOLA',
    imageDescription: 'Condensation-covered Iced NOLA with Ferry Building arches in background.',
    backgroundColor: '#1b3c45',
    fontColor: '#e3f9ff',
    triggers: {
      weather: ['sunny'],
      timeOfDay: ['afternoon'],
      audience: ['tourists', 'shoppers'],
    },
    status: 'published',
    rationale: 'Highlight cold brew favorite as waterfront crowds arrive.',
    priority: 9,
  },
  {
    id: 'variant-bluebottle-wafel',
    headline: 'Warm Wafel Break',
    bodyText: 'Caramelized Liege wafel paired with pour-over for post-run treats.',
    cta: 'Grab & go',
    productName: 'Wafel',
    imageDescription: 'Golden wafel on a Blue Bottle plate next to a pour-over setup.',
    backgroundColor: '#402314',
    fontColor: '#ffe0c2',
    triggers: {
      timeOfDay: ['lunch', 'afternoon'],
      audience: ['tourists', 'office-workers'],
      eventType: ['community'],
    },
    status: 'live',
    rationale: 'Drive pastry attachment rate after morning rush.',
    priority: 8,
  },
  {
    id: 'variant-bluebottle-iced-matcha',
    headline: 'Iced Matcha on the Go',
    bodyText: 'Radiant matcha latte over ice with oat milk option.',
    cta: 'Tap to customize',
    productName: 'Iced Matcha',
    imageDescription: 'Green iced matcha held against Embarcadero skyline.',
    backgroundColor: '#c8e6c9',
    fontColor: '#0f4f2f',
    triggers: {
      weather: ['sunny', 'cloudy'],
      timeOfDay: ['afternoon', 'evening'],
      audience: ['students', 'health-conscious'],
    },
    status: 'published',
    rationale: 'Promote tea alternative for health-focused shoppers.',
    priority: 7,
  },
  {
    id: 'variant-bluebottle-sweet-latte',
    headline: 'Sweet Latte Treat',
    bodyText: 'Hayes Valley Espresso blended with muscovado sugar for Ferry events.',
    cta: 'Add muscovado magic',
    productName: 'Sweet Latte',
    imageDescription: 'Sweet latte with muscovado sugar crystals beside the cup.',
    backgroundColor: '#3d2a22',
    fontColor: '#fbe9e7',
    triggers: {
      timeOfDay: ['evening'],
      audience: ['tourists', 'families'],
      eventType: ['festival'],
    },
    status: 'scheduled',
    rationale: 'Evening treat timed with Ferry Plaza programming.',
    priority: 6,
  },
];

const adVariants: AdVariant[] = variantBlueprints.map((variant, index) => {
  const product = findProductByName(variant.productName);
  return {
    id: variant.id,
    storeBrandId: RESTAURANT_ID,
    headline: variant.headline,
    bodyText: variant.bodyText,
    cta: variant.cta,
    productId: product.id,
    imageUrl: productImageMap[product.id]?.[0] ?? product.images?.[0]?.url ?? DEFAULT_IMAGE,
    imageDescription: variant.imageDescription,
    backgroundColor: variant.backgroundColor,
    fontColor: variant.fontColor,
    triggers: variant.triggers,
    status: variant.status,
    metrics: {
      views: 1800 + index * 150,
      scans: 320 + index * 28,
      conversions: 210 + index * 19,
      dwellTime: 5 + index * 0.3,
      lastUpdated: new Date(BASE_DATE.getTime() + index * 3600000),
    },
    priority: variant.priority,
    rationale: variant.rationale,
    createdAt: new Date(BASE_DATE.getTime() - (index + 1) * 86400000),
    scheduledFor:
      variant.status === 'scheduled'
        ? new Date(BASE_DATE.getTime() + (index + 2) * 3600000)
        : undefined,
  };
});

const pickVariant = (id: string) => adVariants.find((variant) => variant.id === id) ?? adVariants[0];

export const mockDevices: Device[] = [
  {
    id: 'device-bluebottle-fillmore-window',
    deviceId: 'bb-pi-fillmore-01',
    name: 'Fillmore Window Beacon',
    description: 'Street-facing display angled toward Fillmore foot traffic.',
    leaderSideName: 'Street-facing',
    followerSideName: 'Bar-facing',
    locationId: 'location-bluebottle-fillmore',
    storeBrandId: RESTAURANT_ID,
    isActive: true,
    lastHeartbeat: new Date(BASE_DATE.getTime() - 2 * 60 * 1000),
    config: { cameraIndex: 0, targetFps: 5, inputSize: 416 },
    currentAdId: pickVariant('variant-bluebottle-caffe-latte').id,
    createdAt: BASE_DATE,
  },
  {
    id: 'device-bluebottle-ferry-plaza',
    deviceId: 'bb-pi-ferry-01',
    name: 'Ferry Plaza Column',
    description: 'Outdoor-rated column display capturing ferry commuters.',
    leaderSideName: 'Plaza-facing',
    followerSideName: 'Cafe-facing',
    locationId: 'location-bluebottle-ferry',
    storeBrandId: RESTAURANT_ID,
    isActive: true,
    lastHeartbeat: new Date(BASE_DATE.getTime() - 4 * 60 * 1000),
    config: { cameraIndex: 0, targetFps: 5, inputSize: 416 },
    currentAdId: pickVariant('variant-bluebottle-iced-nola').id,
    createdAt: BASE_DATE,
  },
  {
    id: 'device-bluebottle-jackson-lobby',
    deviceId: 'bb-pi-jackson-01',
    name: 'Jackson Square Lobby',
    description: 'Lobby display targeting office tenants & run clubs.',
    leaderSideName: 'Lobby',
    followerSideName: 'Barista line',
    locationId: 'location-bluebottle-jackson',
    storeBrandId: RESTAURANT_ID,
    isActive: true,
    lastHeartbeat: new Date(BASE_DATE.getTime() - 5 * 60 * 1000),
    config: { cameraIndex: 0, targetFps: 5, inputSize: 416 },
    currentAdId: pickVariant('variant-bluebottle-wafel').id,
    createdAt: BASE_DATE,
  },
];

export const mockDeviceStats: DeviceStats[] = mockDevices.map((device, index) => ({
  deviceId: device.id,
  deviceCode: device.deviceId,
  deviceName: device.name,
  currentViewers: 2 + index,
  todayImpressions: 250 + index * 40,
  avgEngagementRate: 32 + index * 3,
  lastEventAt: new Date(BASE_DATE.getTime() - index * 5 * 60 * 1000),
  lastHeartbeat: device.lastHeartbeat,
}));

export const mockDeviceAds: DeviceAdAssignment[] = [
  {
    id: 'device-ad-bluebottle-fillmore-leader',
    deviceId: 'device-bluebottle-fillmore-window',
    adVariantId: pickVariant('variant-bluebottle-caffe-latte').id,
    face: 'leader',
    assignedAt: new Date(BASE_DATE.getTime() - 3 * 60 * 60 * 1000),
    isActive: true,
  },
  {
    id: 'device-ad-bluebottle-fillmore-follower',
    deviceId: 'device-bluebottle-fillmore-window',
    adVariantId: pickVariant('variant-bluebottle-wafel').id,
    face: 'follower',
    assignedAt: new Date(BASE_DATE.getTime() - 2 * 60 * 60 * 1000),
    isActive: true,
  },
  {
    id: 'device-ad-bluebottle-ferry-leader',
    deviceId: 'device-bluebottle-ferry-plaza',
    adVariantId: pickVariant('variant-bluebottle-iced-nola').id,
    face: 'leader',
    assignedAt: new Date(BASE_DATE.getTime() - 4 * 60 * 60 * 1000),
    isActive: true,
  },
  {
    id: 'device-ad-bluebottle-jackson-leader',
    deviceId: 'device-bluebottle-jackson-lobby',
    adVariantId: pickVariant('variant-bluebottle-iced-matcha').id,
    face: 'leader',
    assignedAt: new Date(BASE_DATE.getTime() - 5 * 60 * 60 * 1000),
    isActive: true,
  },
];

export const mockLocationDeployments: LocationDeployment[] = [
  {
    id: 'deployment-bluebottle-fillmore-latte',
    locationId: 'location-bluebottle-fillmore',
    adVariantId: pickVariant('variant-bluebottle-caffe-latte').id,
    deviceIds: ['device-bluebottle-fillmore-window'],
    isActive: true,
    deployedAt: new Date(BASE_DATE.getTime() - 6 * 60 * 60 * 1000),
    performance: {
      views: 1820,
      scans: 355,
      conversions: 248,
      dwellTime: 6.1,
      lastUpdated: new Date(),
    },
  },
  {
    id: 'deployment-bluebottle-ferry-iced',
    locationId: 'location-bluebottle-ferry',
    adVariantId: pickVariant('variant-bluebottle-iced-nola').id,
    deviceIds: ['device-bluebottle-ferry-plaza'],
    isActive: true,
    deployedAt: new Date(BASE_DATE.getTime() - 5 * 60 * 60 * 1000),
    performance: {
      views: 1640,
      scans: 298,
      conversions: 210,
      dwellTime: 5.4,
      lastUpdated: new Date(),
    },
  },
  {
    id: 'deployment-bluebottle-jackson-snack',
    locationId: 'location-bluebottle-jackson',
    adVariantId: pickVariant('variant-bluebottle-wafel').id,
    deviceIds: ['device-bluebottle-jackson-lobby'],
    isActive: true,
    deployedAt: new Date(BASE_DATE.getTime() - 4 * 60 * 60 * 1000),
    performance: {
      views: 1425,
      scans: 265,
      conversions: 185,
      dwellTime: 5.9,
      lastUpdated: new Date(),
    },
  },
];

export const mockEngagementEvents: EngagementEvent[] = [
  {
    id: 'engagement-bluebottle-001',
    deviceId: 'device-bluebottle-fillmore-window',
    adVariantId: pickVariant('variant-bluebottle-caffe-latte').id,
    eventType: 'impression_start',
    personCount: 3,
    lookingCount: 2,
    sessionId: 'session-bb-001',
    recordedAt: new Date(BASE_DATE.getTime() - 20 * 60 * 1000),
  },
  {
    id: 'engagement-bluebottle-002',
    deviceId: 'device-bluebottle-ferry-plaza',
    adVariantId: pickVariant('variant-bluebottle-iced-nola').id,
    eventType: 'interaction',
    personCount: 2,
    lookingCount: 1,
    sessionId: 'session-bb-002',
    recordedAt: new Date(BASE_DATE.getTime() - 15 * 60 * 1000),
  },
  {
    id: 'engagement-bluebottle-003',
    deviceId: 'device-bluebottle-jackson-lobby',
    adVariantId: pickVariant('variant-bluebottle-wafel').id,
    eventType: 'qr_scan',
    personCount: 1,
    lookingCount: 1,
    sessionId: 'session-bb-003',
    recordedAt: new Date(BASE_DATE.getTime() - 10 * 60 * 1000),
  },
];

const dataset: MockDataSet = {
  user: mockUser,
  storeBrand: mockStoreBrand,
  locations: mockLocations,
  nearbyEvents: mockNearbyEvents,
  products,
  adVariants,
  locationDeployments: mockLocationDeployments,
  devices: mockDevices,
  deviceAds: mockDeviceAds,
  deviceStats: mockDeviceStats,
  engagementEvents: mockEngagementEvents,
};

export function getAllMockData(): MockDataSet {
  return dataset;
}
