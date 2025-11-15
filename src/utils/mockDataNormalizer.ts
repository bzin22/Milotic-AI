// Internal legacy types for normalization (not exported)
interface LegacyProductImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

interface LegacyProduct {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  images: LegacyProductImage[];
  inStock: boolean;
  createdAt: Date;
  category?: string;
  calories?: string;
}

interface LegacyTriggerConditions {
  weather?: import('../types/dashboard').WeatherCondition[];
  temperatureMin?: number;
  temperatureMax?: number;
  temperature?: {
    min?: number;
    max?: number;
    unit?: string;
  };
  timeOfDay?: import('../types/dashboard').TimeOfDay[];
  audience?: import('../types/dashboard').AudienceType[];
  eventType?: import('../types/dashboard').EventType[];
  footTraffic?: string[];
  tags?: string[];
  humidity?: { min?: number | null; max?: number | null };
  windSpeed?: { min?: number | null; max?: number | null };
}

interface LegacyPerformanceMetrics {
  views: number;
  scans: number;
  conversions: number;
  dwellTime?: number;
  lastUpdated: Date;
}

interface LegacyAdVariant {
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
  triggers: LegacyTriggerConditions;
  status: string;
  metrics: LegacyPerformanceMetrics;
  priority?: number;
  rationale?: string;
  scheduledFor?: Date;
  createdAt: Date;
}

interface LegacyLocationDeployment {
  id: string;
  locationId: string;
  adVariantId: string;
  deviceIds?: string[];
  isActive: boolean;
  deployedAt: Date;
  undeployedAt?: Date;
  performanceMetrics: LegacyPerformanceMetrics;
}

interface LegacyNearbyEvent {
  id: string;
  name: string;
  description: string;
  type: import('../types/dashboard').EventType;
  venue: string;
  date: Date;
  coordinates: {
    lat: number;
    lng: number;
  };
  distance: number;
}

interface LegacyDeviceAdAssignment {
  id: string;
  deviceId: string;
  adVariantId: string;
  face: number | 'leader' | 'follower';
  assignedAt?: Date;
  isActive?: boolean;
  undeployedAt?: Date;
}

interface LegacyMockDataSet {
  user: import('../types/dashboard').User;
  restaurant: import('../types/dashboard').Restaurant;
  locations: import('../types/dashboard').Location[];
  nearbyEvents: LegacyNearbyEvent[];
  products: LegacyProduct[];
  adVariants: LegacyAdVariant[];
  locationDeployments: LegacyLocationDeployment[];
  devices?: import('../types/dashboard').Device[];
  deviceAds?: LegacyDeviceAdAssignment[];
  deviceStats?: import('../types/dashboard').DeviceStats[];
  engagementEvents?: import('../types/dashboard').EngagementEvent[];
}
import {
  type AdVariant,
  type DashboardDataSet,
  type DeviceAdAssignment,
  type LocationDeployment,
  type NearbyEvent,
  type Product,
  type ProductAsset,
  type TemperatureUnit,
  type TriggerConditions,
  type FootTrafficLevel,
} from '../types/dashboard';
import { parseDashboardDataset } from '../types/schemas';

const DEFAULT_TEMPERATURE_UNIT: TemperatureUnit = 'fahrenheit';

const normalizeRangeValue = (range?: { min?: number | null; max?: number | null }) => {
  if (range?.min == null && range?.max == null) return undefined;
  return {
    min: range?.min ?? undefined,
    max: range?.max ?? undefined,
  };
};
const VALID_STATUSES: AdVariant['status'][] = ['draft', 'published', 'live', 'scheduled', 'archived'];

function normalizeStatus(status: string): AdVariant['status'] {
  if (status === 'approved') return 'published';
  if (VALID_STATUSES.includes(status as AdVariant['status'])) {
    return status as AdVariant['status'];
  }
  return 'draft';
}

function normalizeProductAsset(product: LegacyProduct): ProductAsset[] {
  return product.images.map((image, index) => ({
    id: image.id,
    productId: product.id,
    kind: 'hero',
    url: image.url,
    thumbnailUrl: image.url,
    aspectRatio: '4:5',
    focalPoint: { x: 0.5, y: 0.5 },
    isPrimary: image.isPrimary ?? index === 0,
    createdAt: product.createdAt,
  }));
}

function normalizeTriggers(triggers: LegacyTriggerConditions): TriggerConditions {
  const normalized: TriggerConditions = {};

  if (triggers.weather?.length) {
    normalized.weather = triggers.weather;
  }
  if (triggers.timeOfDay?.length) {
    normalized.timeOfDay = triggers.timeOfDay;
  }
  if (triggers.audience?.length) {
    normalized.audience = triggers.audience;
  }
  if (triggers.eventType?.length) {
    normalized.eventType = triggers.eventType;
  }
  const minTemp = triggers.temperature?.min ?? triggers.temperatureMin;
  const maxTemp = triggers.temperature?.max ?? triggers.temperatureMax;
  if (typeof minTemp === 'number' || typeof maxTemp === 'number') {
    normalized.temperature = {
      unit: triggers.temperature?.unit === 'celsius' ? 'celsius' : DEFAULT_TEMPERATURE_UNIT,
      min: minTemp,
      max: maxTemp,
    };
  }
  if (triggers.humidity) {
    normalized.humidity = normalizeRangeValue(triggers.humidity);
  }
  if (triggers.windSpeed) {
    normalized.windSpeed = normalizeRangeValue(triggers.windSpeed);
  }
  if (triggers.footTraffic?.length) {
    normalized.footTraffic = triggers.footTraffic as FootTrafficLevel[];
  }
  if (triggers.tags?.length) {
    normalized.tags = triggers.tags;
  }

  return normalized;
}

function normalizePerformance(metrics?: Partial<LegacyPerformanceMetrics>) {
  return {
    views: metrics?.views ?? 0,
    scans: metrics?.scans ?? 0,
    conversions: metrics?.conversions ?? 0,
    dwellTime: metrics?.dwellTime ?? 0,
    lastUpdated: metrics?.lastUpdated ?? new Date(),
  };
}

function normalizeAdVariant(variant: LegacyAdVariant): AdVariant {
  return {
    ...variant,
    priority: variant.priority ?? 5,
    rationale:
      variant.rationale ||
      'AI-generated rationale: aligns with current context and product positioning.',
    status: normalizeStatus(variant.status),
    performance: normalizePerformance(variant.metrics),
    triggers: normalizeTriggers(variant.triggers),
  };
}

function normalizeLocationDeployment(
  deployment: LegacyLocationDeployment,
): LocationDeployment {
  const { performanceMetrics, ...rest } = deployment;
  return {
    ...rest,
    performance: normalizePerformance(performanceMetrics),
  };
}

function normalizeNearbyEvent(event: LegacyNearbyEvent): NearbyEvent {
  return {
    id: event.id,
    title: event.name,
    description: event.description,
    type: event.type,
    venue: event.venue,
    startsAt: event.date,
    location: event.coordinates,
    distanceMiles: event.distance,
    source: 'manual',
  };
}

function normalizeDeviceAssignment(
  assignment: LegacyDeviceAdAssignment | DeviceAdAssignment,
): DeviceAdAssignment {
  const deployedAt = 'assignedAt' in assignment && assignment.assignedAt 
    ? assignment.assignedAt 
    : 'deployedAt' in assignment ? assignment.deployedAt : new Date();

  return {
    id: assignment.id,
    deviceId: assignment.deviceId,
    adVariantId: assignment.adVariantId,
    face: assignment.face as import('../types/dashboard').SignFace,
    deployedAt: deployedAt ?? new Date(),
    undeployedAt: assignment.undeployedAt,
    isCurrent: 'isActive' in assignment ? assignment.isActive ?? true : 'isCurrent' in assignment ? assignment.isCurrent : true,
  };
}

export function normalizeMockDataSet(legacy: LegacyMockDataSet): DashboardDataSet {
  const products: Product[] = legacy.products.map((product) => {
    const { images: _images, ...rest } = product;
    return {
      ...rest,
      assets: normalizeProductAsset(product),
    };
  });

  const adVariants: AdVariant[] = legacy.adVariants.map(normalizeAdVariant);
  const locationDeployments: LocationDeployment[] = legacy.locationDeployments.map(
    normalizeLocationDeployment,
  );
  const nearbyEvents: NearbyEvent[] = legacy.nearbyEvents.map(normalizeNearbyEvent);
  const deviceAds: DeviceAdAssignment[] = (legacy.deviceAds ?? []).map(normalizeDeviceAssignment);

  const deviceStats = (legacy.deviceStats ?? []).map((stat) => {
    const device = (legacy.devices ?? []).find((d) => d.id === stat.deviceId);
    return {
      ...stat,
      deviceCode: device?.deviceId ?? stat.deviceId,
      deviceName: device?.name ?? stat.deviceId,
      lastHeartbeat: device?.lastHeartbeat ?? stat.lastEventAt ?? new Date(),
    };
  });

  const dataset: DashboardDataSet = {
    user: legacy.user,
    restaurant: legacy.restaurant,
    locations: legacy.locations,
    nearbyEvents,
    products,
    adVariants,
    locationDeployments,
    devices: legacy.devices ?? [],
    deviceAds,
    deviceStats,
    engagementEvents: legacy.engagementEvents,
    styleReferences: [],
  };

  return parseDashboardDataset(dataset);
}
