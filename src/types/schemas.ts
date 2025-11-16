import { z } from 'zod';
import type { DashboardDataSet } from './dashboard';

const productAssetKinds = ['hero', 'lifestyle', 'ingredient', 'packaging', 'logo'] as const;
const weatherConditions = [
  'sunny',
  'cloudy',
  'rainy',
  'drizzle',
  'snowy',
  'foggy',
  'stormy',
  'windy',
  'extreme-heat',
  'extreme-cold',
] as const;
const timesOfDay = ['morning', 'lunch', 'afternoon', 'evening', 'night', 'late-night'] as const;
const audienceTypes = [
  'commuters',
  'office-workers',
  'students',
  'shoppers',
  'tourists',
  'families',
  'health-conscious',
  'locals',
] as const;
const eventTypes = [
  'market-day',
  'concert',
  'sports-game',
  'festival',
  'holiday',
  'rush-hour',
  'community',
  'conference',
  'cultural',
] as const;
const footTrafficLevels = ['low', 'medium', 'high', 'very-high'] as const;
const temperatureUnits = ['fahrenheit', 'celsius'] as const;

const isoDate = z
  .union([z.string(), z.date()])
  .transform((value) => (value instanceof Date ? value : new Date(value)));

const geoPointSchema = z.object({
  lat: z.number(),
  lng: z.number(),
});

const productAssetSchema = z.object({
  id: z.string(),
  productId: z.string(),
  kind: z.enum(productAssetKinds),
  url: z.string(),
  thumbnailUrl: z.string().optional(),
  aspectRatio: z.string().optional(),
  focalPoint: z
    .object({
      x: z.number(),
      y: z.number(),
    })
    .optional(),
  isPrimary: z.boolean().default(false),
  createdAt: isoDate,
});

const productSchema = z.object({
  id: z.string(),
  storeBrandId: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  inStock: z.boolean(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  assets: z.array(productAssetSchema).default([]),
  createdAt: isoDate,
});

const triggerRangeSchema = z.object({
  min: z.number().optional(),
  max: z.number().optional(),
});

const triggerConditionsSchema = z.object({
  weather: z.array(z.enum(weatherConditions)).optional(),
  temperature: triggerRangeSchema
    .extend({
      unit: z.enum(temperatureUnits).optional(),
    })
    .optional(),
  humidity: triggerRangeSchema.optional(),
  windSpeed: triggerRangeSchema.optional(),
  timeOfDay: z.array(z.enum(timesOfDay)).optional(),
  audience: z.array(z.enum(audienceTypes)).optional(),
  eventType: z.array(z.enum(eventTypes)).optional(),
  footTraffic: z.array(z.enum(footTrafficLevels)).optional(),
  tags: z.array(z.string()).optional(),
});

const performanceSummarySchema = z.object({
  views: z.number(),
  scans: z.number(),
  conversions: z.number(),
  dwellTime: z.number(),
  lastUpdated: isoDate,
  trendPercent: z.number().optional(),
});

const adVariantSchema = z.object({
  id: z.string(),
  storeBrandId: z.string(),
  headline: z.string(),
  bodyText: z.string(),
  cta: z.string(),
  productId: z.string(),
  imageUrl: z.string(),
  imageDescription: z.string(),
  backgroundColor: z.string(),
  fontColor: z.string(),
  coverAssetId: z.string().optional(),
  triggers: triggerConditionsSchema.default({}),
  rationale: z.string(),
  status: z.string(),
  performance: performanceSummarySchema.optional(),
  priority: z.number(),
  createdAt: isoDate,
  scheduledFor: isoDate.optional(),
});

const locationSchema = z.object({
  id: z.string(),
  storeBrandId: z.string(),
  name: z.string(),
  address: z.string(),
  coordinates: geoPointSchema,
  displayId: z.string(),
  isActive: z.boolean(),
  createdAt: isoDate,
});

const nearbyEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  type: z.enum(eventTypes),
  venue: z.string(),
  startsAt: isoDate,
  endsAt: isoDate.optional(),
  location: geoPointSchema,
  distanceMiles: z.number().optional(),
  source: z.enum(['manual', 'ticketmaster', 'eventbrite', 'other']).optional(),
});

const deploymentSchema = z.object({
  id: z.string(),
  locationId: z.string(),
  adVariantId: z.string(),
  deployedAt: isoDate,
  undeployedAt: isoDate.optional(),
  isActive: z.boolean(),
  performance: performanceSummarySchema.extend({
    deviceCount: z.number().optional(),
  }).optional(),
});

const deviceConfigSchema = z.object({
  cameraIndex: z.number().optional(),
  targetFps: z.number().optional(),
  inputSize: z.number().optional(),
  face: z.enum(['leader', 'follower']).optional(),
  primaryAdSlot: z.enum(['leader', 'follower']).optional(),
});

const deviceSchema = z.object({
  id: z.string(),
  deviceId: z.string(),
  name: z.string(),
  description: z.string().optional(),
  leaderSideName: z.string(),
  followerSideName: z.string(),
  locationId: z.string(),
  storeBrandId: z.string(),
  isActive: z.boolean(),
  lastHeartbeat: isoDate.nullable(),
  config: deviceConfigSchema.default({}),
  currentAdId: z.string().optional(),
  createdAt: isoDate,
});

const deviceAdSchema = z.object({
  id: z.string(),
  deviceId: z.string(),
  adVariantId: z.string(),
  face: z.enum(['leader', 'follower']),
  deployedAt: isoDate,
  undeployedAt: isoDate.optional(),
  isCurrent: z.boolean(),
});

const deviceStatsSchema = z.object({
  deviceId: z.string(),
  deviceCode: z.string(),
  deviceName: z.string(),
  currentViewers: z.number(),
  todayImpressions: z.number(),
  avgEngagementRate: z.number(),
  lastEventAt: isoDate.nullable(),
  lastHeartbeat: isoDate.nullable(),
});

const engagementEventSchema = z.object({
  id: z.string(),
  deviceId: z.string(),
  adVariantId: z.string().optional(),
  eventType: z.string(),
  personCount: z.number(),
  lookingCount: z.number(),
  durationMs: z.number().optional(),
  sessionId: z.string().optional(),
  recordedAt: isoDate,
  createdAt: isoDate.optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const dashboardDatasetSchema = z.object({
  user: z.object({
    id: z.string(),
    email: z.string(),
    name: z.string(),
    role: z.string(),
    storeBrandId: z.string().optional(),
    createdAt: isoDate,
  }),
  storeBrand: z.object({
    id: z.string(),
    name: z.string(),
    brandName: z.string(),
    logoUrl: z.string(),
    ownerId: z.string(),
    isActive: z.boolean(),
    createdAt: isoDate,
    settings: z
      .object({
        primaryColor: z.string(),
        timezone: z.string(),
        currency: z.string(),
      })
      .optional(),
  }),
  locations: z.array(locationSchema),
  nearbyEvents: z.array(nearbyEventSchema),
  products: z.array(productSchema),
  adVariants: z.array(adVariantSchema),
  locationDeployments: z.array(deploymentSchema),
  devices: z.array(deviceSchema),
  deviceAds: z.array(deviceAdSchema),
  deviceStats: z.array(deviceStatsSchema).optional(),
  engagementEvents: z.array(engagementEventSchema).optional(),
});

export type DashboardDatasetSchema = z.infer<typeof dashboardDatasetSchema>;

export function parseDashboardDataset(data: unknown): DashboardDataSet {
  return dashboardDatasetSchema.parse(data) as DashboardDataSet;
}
