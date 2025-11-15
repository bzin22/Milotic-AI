export type ISODateString = string;

export type WeatherCondition =
  | 'sunny'
  | 'cloudy'
  | 'rainy'
  | 'drizzle'
  | 'snowy'
  | 'foggy'
  | 'stormy'
  | 'windy'
  | 'extreme-heat'
  | 'extreme-cold';

export type TimeOfDay = 'morning' | 'lunch' | 'afternoon' | 'evening' | 'night' | 'late-night';

export type AudienceType =
  | 'commuters'
  | 'office-workers'
  | 'students'
  | 'shoppers'
  | 'tourists'
  | 'families'
  | 'health-conscious'
  | 'locals';

export type EventType =
  | 'market-day'
  | 'concert'
  | 'sports-game'
  | 'festival'
  | 'holiday'
  | 'rush-hour'
  | 'community'
  | 'conference'
  | 'cultural';

export type TemperatureUnit = 'fahrenheit' | 'celsius';
export type FootTrafficLevel = 'low' | 'medium' | 'high' | 'very-high';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface NumericRange {
  min?: number;
  max?: number;
}

export interface TriggerTemperatureRange extends NumericRange {
  unit?: TemperatureUnit;
}

export interface TriggerConditions {
  weather?: WeatherCondition[];
  temperature?: TriggerTemperatureRange;
  humidity?: NumericRange;
  windSpeed?: NumericRange;
  timeOfDay?: TimeOfDay[];
  audience?: AudienceType[];
  eventType?: EventType[];
  footTraffic?: FootTrafficLevel[];
  tags?: string[];
}

// User roles and authentication
export type UserRole = 'super-admin' | 'store-brand-admin' | 'location-manager';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  storeBrandId?: string; // Only set for store-brand-admin and location-manager
  storeBrand?: StoreBrand; // Optional populated store brand data
  restaurantId?: string; // Legacy alias for store brands (to maintain compatibility)
  restaurant?: StoreBrand;
  createdAt?: Date;
}

// Store brand and location management
export interface StoreBrand {
  id: string;
  name: string;
  brandName: string;
  logoUrl: string;
  ownerId: string; // User ID of the restaurant owner
  isActive: boolean;
  createdAt: Date;
  settings?: {
    primaryColor?: string;
    timezone?: string;
    currency?: string;
    themeDescription?: string;
    titleFont?: string;
    bodyFont?: string;
    contact?: {
      address?: string;
      phone?: string;
      website?: string;
    };
  };
}

export type Restaurant = StoreBrand;

export interface Location {
  id: string;
  restaurantId: string;
  name: string;
  address: string;
  coordinates: GeoPoint;
  displayId: string; // e.g., "BBL-MSG-01"
  isActive: boolean;
  createdAt: Date;
}

// Nearby events affecting ad performance
export interface NearbyEvent {
  id: string;
  title: string;
  description?: string;
  type: EventType;
  venue: string;
  startsAt: Date;
  endsAt?: Date;
  location: GeoPoint;
  distanceMiles?: number;
  source?: 'manual' | 'ticketmaster' | 'eventbrite' | 'other';
}

export interface PerformanceSummary {
  views: number;
  scans: number;
  conversions: number;
  dwellTime: number;
  lastUpdated: Date;
  trendPercent?: number;
}

export interface DeploymentPerformance extends PerformanceSummary {
  deviceCount?: number;
}

// Ad deployment tracking
export interface LocationDeployment {
  id: string;
  locationId: string;
  adVariantId: string;
  deployedAt: Date;
  undeployedAt?: Date;
  isActive: boolean;
  performance?: DeploymentPerformance;
}

export type ProductAssetKind = 'hero' | 'lifestyle' | 'ingredient' | 'packaging' | 'logo';

export interface ProductAsset {
  id: string;
  productId: string;
  kind: ProductAssetKind;
  url: string;
  thumbnailUrl?: string;
  aspectRatio?: string;
  focalPoint?: { x: number; y: number };
  isPrimary: boolean;
  createdAt: Date;
}

export interface Product {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  assets: ProductAsset[];
  inStock: boolean;
  category?: string;
  tags?: string[];
  createdAt: Date;
}

export type AdVariantStatus = 'draft' | 'published' | 'live' | 'scheduled' | 'archived';

export interface AdVariant {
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
  coverAssetId?: string;
  titleFont?: string;
  bodyFont?: string;
  triggers: TriggerConditions;
  rationale: string;
  status: AdVariantStatus;
  performance?: PerformanceSummary;
  priority: number;
  createdAt: Date;
  scheduledFor?: Date;
}

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: Date;
}

export type DashboardView = 'overview' | 'assets' | 'variants' | 'analytics';

export interface CurrentContext {
  locationId: string | null;
  capturedAt: Date;
  weather: WeatherCondition;
  temperature: number;
  temperatureUnit: TemperatureUnit;
  humidity: number;
  windSpeed: number;
  timeOfDay: TimeOfDay;
  audience: AudienceType;
  footTraffic: FootTrafficLevel;
  nearbyEvents: NearbyEvent[];
}

// Device management (Raspberry Pi integration)
export type SignFace = 'leader' | 'follower';

export interface DeviceConfig {
  cameraIndex?: number;
  targetFps?: number;
  inputSize?: number;
  face?: SignFace;
  primaryAdSlot?: SignFace;
}

export interface Device {
  id: string;
  deviceId: string; // e.g., "pi5-001"
  name: string;
  description?: string;
  leaderSideName: string; // Customizable name for leader display
  followerSideName: string; // Customizable name for follower display
  locationId: string;
  restaurantId: string;
  isActive: boolean;
  lastHeartbeat: Date | null;
  config: DeviceConfig;
  currentAdId?: string;
  createdAt: Date;
}

export type EngagementEventType =
  | 'impression_start'
  | 'impression_end'
  | 'gaze_event'
  | 'heartbeat'
  | 'context_update';

export interface EngagementEvent {
  id: string;
  deviceId: string;
  adVariantId?: string;
  eventType: EngagementEventType;
  personCount: number;
  lookingCount: number;
  durationMs?: number;
  sessionId?: string;
  recordedAt: Date;
  createdAt?: Date;
  metadata?: Record<string, unknown>;
}

export interface DeviceStats {
  deviceId: string;
  deviceCode: string;
  deviceName: string;
  currentViewers: number;
  todayImpressions: number;
  avgEngagementRate: number;
  lastEventAt: Date | null;
  lastHeartbeat: Date | null;
}

export interface DeviceAdAssignment {
  id: string;
  deviceId: string;
  adVariantId: string;
  face: SignFace;
  deployedAt: Date;
  undeployedAt?: Date;
  isCurrent: boolean;
}

export interface StyleReference {
  id: string;
  restaurantId: string;
  name: string;
  description?: string;
  imageUrl: string;
  thumbnailUrl?: string;
  tags: string[];
  createdAt: Date;
}

export interface DashboardDataSet {
  user: User;
  restaurant: Restaurant;
  locations: Location[];
  nearbyEvents: NearbyEvent[];
  products: Product[];
  adVariants: AdVariant[];
  locationDeployments: LocationDeployment[];
  devices: Device[];
  deviceAds: DeviceAdAssignment[];
  deviceStats?: DeviceStats[];
  engagementEvents?: EngagementEvent[];
  styleReferences: StyleReference[];
}
