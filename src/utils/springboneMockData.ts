import rawDataset from '../data/springboneMockData.json' assert { type: 'json' };
import type {
  User,
  Restaurant,
  Location,
  Device,
  DeviceStats,
  EngagementEvent,
  WeatherCondition,
  TimeOfDay,
  AudienceType,
  EventType,
} from '../types/dashboard';

// Internal types for mock data (will be normalized by mockDataNormalizer)
interface ProductImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

interface Product {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  images: ProductImage[];
  inStock: boolean;
  createdAt: Date;
}

interface AdVariant {
  id: string;
  restaurantId: string;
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
  deviceIds?: string[];
  isActive: boolean;
  deployedAt: Date;
  undeployedAt?: Date;
  performanceMetrics: {
    views: number;
    scans: number;
    conversions: number;
    dwellTime?: number;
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

interface DeviceAdAssignment {
  id: string;
  deviceId: string;
  adVariantId: string;
  face: 'leader' | 'follower' | number;
  assignedAt?: Date;
  deployedAt?: Date;
  isActive?: boolean;
  isCurrent?: boolean;
  undeployedAt?: Date;
}

interface MockDataSet {
  user: User;
  restaurant: Restaurant;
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

type RawDate = string;

interface RawUser extends Omit<User, 'createdAt'> {
  createdAt: RawDate;
}

interface RawRestaurant extends Omit<Restaurant, 'createdAt'> {
  createdAt: RawDate;
}

interface RawLocation extends Omit<Location, 'createdAt'> {
  createdAt: RawDate;
}

interface RawNearbyEvent extends Omit<NearbyEvent, 'date'> {
  date: RawDate;
}

interface RawProduct extends Omit<Product, 'createdAt'> {
  createdAt: RawDate;
}

interface RawAdVariant
  extends Omit<AdVariant, 'createdAt' | 'scheduledFor' | 'metrics'> {
  createdAt: RawDate;
  scheduledFor?: RawDate;
  metrics: Omit<AdVariant['metrics'], 'lastUpdated'> & {
    lastUpdated: RawDate;
  };
}

interface RawLocationDeployment
  extends Omit<LocationDeployment, 'deployedAt' | 'undeployedAt' | 'performanceMetrics'> {
  deployedAt: RawDate;
  undeployedAt?: RawDate;
  performanceMetrics: Omit<LocationDeployment['performanceMetrics'], 'lastUpdated'> & {
    lastUpdated: RawDate;
  };
}

interface RawDevice extends Omit<Device, 'lastHeartbeat' | 'createdAt'> {
  lastHeartbeat: RawDate;
  createdAt: RawDate;
}

interface RawDeviceAd extends Omit<DeviceAdAssignment, 'assignedAt' | 'deployedAt'> {
  assignedAt?: RawDate;
  deployedAt?: RawDate;
  isCurrent?: boolean;
}

interface RawDeviceStats {
  deviceId: string;
  currentViewers: number;
  todayImpressions: number;
  avgEngagementRate: number;
  lastEventAt: RawDate;
  deviceCode?: string;
  deviceName?: string;
  lastHeartbeat?: RawDate | null;
}

interface RawEngagementEvent extends Omit<EngagementEvent, 'recordedAt' | 'createdAt'> {
  recordedAt: RawDate;
  createdAt?: RawDate;
}

interface RawMockData {
  user: RawUser;
  restaurant: RawRestaurant;
  locations: RawLocation[];
  nearbyEvents: RawNearbyEvent[];
  products: RawProduct[];
  adVariants: RawAdVariant[];
  locationDeployments: RawLocationDeployment[];
  devices?: RawDevice[];
  deviceAds?: RawDeviceAd[];
  deviceStats?: RawDeviceStats[];
  engagementEvents?: RawEngagementEvent[];
}

const rawData = rawDataset as RawMockData;

const toDate = (value: RawDate): Date => new Date(value);

const parseUser = (raw: RawUser): User => ({
  ...raw,
  createdAt: toDate(raw.createdAt),
});

const parseRestaurant = (raw: RawRestaurant): Restaurant => ({
  ...raw,
  createdAt: toDate(raw.createdAt),
});

const parseLocations = (rawLocations: RawLocation[]): Location[] =>
  rawLocations.map((location) => ({
    ...location,
    createdAt: toDate(location.createdAt),
  }));

const parseNearbyEvents = (rawEvents: RawNearbyEvent[]): NearbyEvent[] =>
  rawEvents.map((event) => ({
    ...event,
    date: toDate(event.date),
  }));

const parseProducts = (rawProducts: RawProduct[]): Product[] =>
  rawProducts.map((product) => ({
    ...product,
    createdAt: toDate(product.createdAt),
  }));

const parseAdVariants = (rawVariants: RawAdVariant[]): AdVariant[] =>
  rawVariants.map(({ metrics, scheduledFor, ...variant }) => ({
    ...variant,
    metrics: {
      ...metrics,
      lastUpdated: toDate(metrics.lastUpdated),
    },
    createdAt: toDate(variant.createdAt),
    scheduledFor: scheduledFor ? toDate(scheduledFor) : undefined,
  }));

const parseLocationDeployments = (
  rawDeployments: RawLocationDeployment[],
): LocationDeployment[] =>
  rawDeployments.map(({ performanceMetrics, ...deployment }) => ({
    ...deployment,
    deployedAt: toDate(deployment.deployedAt),
    undeployedAt: deployment.undeployedAt ? toDate(deployment.undeployedAt) : undefined,
    performanceMetrics: {
      ...performanceMetrics,
      lastUpdated: toDate(performanceMetrics.lastUpdated),
    },
  }));

const parseDevices = (devices: RawDevice[] = []): Device[] =>
  devices.map(({ lastHeartbeat, createdAt, ...device }) => ({
    ...device,
    lastHeartbeat: toDate(lastHeartbeat),
    createdAt: toDate(createdAt),
  }));

const parseDeviceAds = (deviceAds: RawDeviceAd[] = []): DeviceAdAssignment[] =>
  deviceAds.map(({ assignedAt, deployedAt, isCurrent, ...deviceAd }) => ({
    ...deviceAd,
    assignedAt: toDate(assignedAt ?? deployedAt ?? new Date().toISOString()),
    isActive: deviceAd.isActive ?? isCurrent ?? true,
  }));

const parseDeviceStats = (deviceStats: RawDeviceStats[] = []): DeviceStats[] =>
  deviceStats.map(({ lastEventAt, ...stats }) => ({
    ...stats,
    deviceCode: stats.deviceCode || stats.deviceId,
    deviceName: stats.deviceName || 'Unknown Device',
    lastEventAt: toDate(lastEventAt),
    lastHeartbeat: stats.lastHeartbeat ? toDate(stats.lastHeartbeat) : null,
  }));

const parseEngagementEvents = (events: RawEngagementEvent[] = []): EngagementEvent[] =>
  events.map(({ recordedAt, createdAt, ...event }) => ({
    ...event,
    recordedAt: toDate(recordedAt),
    ...(createdAt && { createdAt: toDate(createdAt) }),
  }));

export function getAllMockData(): MockDataSet {
  return {
    user: parseUser(rawData.user),
    restaurant: parseRestaurant(rawData.restaurant),
    locations: parseLocations(rawData.locations),
    nearbyEvents: parseNearbyEvents(rawData.nearbyEvents),
    products: parseProducts(rawData.products),
    adVariants: parseAdVariants(rawData.adVariants),
    locationDeployments: parseLocationDeployments(rawData.locationDeployments),
    devices: parseDevices(rawData.devices),
    deviceAds: parseDeviceAds(rawData.deviceAds),
    deviceStats: parseDeviceStats(rawData.deviceStats),
    engagementEvents: parseEngagementEvents(rawData.engagementEvents),
  };
}
