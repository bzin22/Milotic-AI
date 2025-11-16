import { atom } from 'jotai';
import {
  productsAtom,
  adVariantsAtom,
  productSearchAtom,
  variantFilterAtom,
  currentContextAtom,
  currentUserAtom,
  currentStoreBrandAtom,
  selectedLocationAtom,
  locationDeploymentsAtom,
  nearbyEventsAtom,
  allLocationsAtom,
  devicesAtom,
  deviceStatsAtom,
  engagementEventsAtom,
  selectedDeviceAtom,
  deviceAdAssignmentsAtom,
} from './atoms';
import type { Device, DeviceStats, AdVariant } from '../types/dashboard';

// Get current storeBrand ID based on user role
export const currentStoreBrandIdAtom = atom((get) => {
  const user = get(currentUserAtom);
  const storeBrand = get(currentStoreBrandAtom);
  
  // Super-admin can select storeBrand, others use their assigned storeBrand
  if (user?.role === 'super-admin') {
    return storeBrand?.id || null;
  }
  return user?.storeBrandId || null;
});

// Get locations for current storeBrand
export const currentStoreBrandLocationsAtom = atom((get) => {
  const locations = get(allLocationsAtom);
  const storeBrandId = get(currentStoreBrandIdAtom);
  
  if (!storeBrandId) return locations;
  return locations.filter(l => l.storeBrandId === storeBrandId);
});

// Get events near selected location
export const locationEventsAtom = atom((get) => {
  const events = get(nearbyEventsAtom);
  const location = get(selectedLocationAtom);
  
  if (!location) return events;
  
  // Filter events within 2 miles and sort by distance
  return events
    .filter(e => (e.distanceMiles ?? 0) <= 2)
    .sort((a, b) => (a.distanceMiles ?? 0) - (b.distanceMiles ?? 0));
});

// Get deployments for selected location
export const currentLocationDeploymentsAtom = atom((get) => {
  const deployments = get(locationDeploymentsAtom);
  const location = get(selectedLocationAtom);
  
  if (!location) return [];
  
  return deployments.filter(d => d.locationId === location.id && d.isActive);
});

// Get deployed ad variants for selected location
export const deployedAdVariantsAtom = atom((get) => {
  const variants = get(adVariantsAtom);
  const deployments = get(currentLocationDeploymentsAtom);
  
  const deployedVariantIds = new Set(deployments.map(d => d.adVariantId));
  return variants.filter(v => deployedVariantIds.has(v.id));
});

// Location performance statistics
export const locationStatsAtom = atom((get) => {
  const deployments = get(currentLocationDeploymentsAtom);
  
  const totalViews = deployments.reduce(
    (sum, d) => sum + (d.performance?.views ?? 0),
    0,
  );
  const totalScans = deployments.reduce(
    (sum, d) => sum + (d.performance?.scans ?? 0),
    0,
  );
  const totalConversions = deployments.reduce(
    (sum, d) => sum + (d.performance?.conversions ?? 0),
    0,
  );
  
  const conversionRate = totalScans > 0 ? (totalConversions / totalScans) * 100 : 0;
  
  return {
    totalViews,
    totalScans,
    totalConversions,
    conversionRate,
    activeAds: deployments.length,
  };
});

// Filtered products based on search AND storeBrand
export const filteredProductsAtom = atom((get) => {
  const products = get(productsAtom);
  const search = get(productSearchAtom).toLowerCase();
  const storeBrandId = get(currentStoreBrandIdAtom);
  
  let filtered = products;
  
  // Filter by storeBrand
  if (storeBrandId) {
    filtered = filtered.filter(p => p.storeBrandId === storeBrandId);
  }
  
  // Filter by search
  if (search) {
    filtered = filtered.filter(
      (product) =>
        product.name.toLowerCase().includes(search) ||
        product.description.toLowerCase().includes(search)
    );
  }
  
  return filtered;
});

// Filtered ad variants based on filters AND storeBrand
export const filteredAdVariantsAtom = atom((get) => {
  const variants = get(adVariantsAtom);
  const filters = get(variantFilterAtom);
  const storeBrandId = get(currentStoreBrandIdAtom);
  
  let filtered = [...variants];
  
  // Filter by storeBrand
  if (storeBrandId) {
    filtered = filtered.filter((v) => v.storeBrandId === storeBrandId);
  }
  
  if (filters.status.length > 0) {
    filtered = filtered.filter((v) => filters.status.includes(v.status));
  }
  
  if (filters.product) {
    filtered = filtered.filter((v) => v.productId === filters.product);
  }
  
  return filtered.sort((a, b) => b.priority - a.priority);
});

// Dashboard statistics (filtered by storeBrand)
export const dashboardStatsAtom = atom((get) => {
  const variants = get(filteredAdVariantsAtom); // Use filtered variants
  const liveAd = variants.find((v) => v.status === 'live');
  
  const totalScans = variants.reduce((sum, v) => sum + (v.performance?.scans ?? 0), 0);
  const totalViews = variants.reduce((sum, v) => sum + (v.performance?.views ?? 0), 0);
  const totalConversions = variants.reduce(
    (sum, v) => sum + (v.performance?.conversions ?? 0),
    0,
  );
  
  const conversionRate = totalScans > 0 ? (totalConversions / totalScans) * 100 : 0;
  const activeVariants = variants.filter((v) => v.status === 'published' || v.status === 'live').length;
  
  return {
    activeVariants,
    totalScans,
    totalViews,
    totalConversions,
    conversionRate,
    liveAdsCount: liveAd ? 1 : 0,
  };
});

// Next scheduled ad
export const nextScheduledAdAtom = atom((get) => {
  const variants = get(adVariantsAtom);
  const now = new Date();
  
  const scheduled = variants
    .filter((v) => v.status === 'scheduled' && v.scheduledFor && v.scheduledFor > now)
    .sort((a, b) => {
      if (!a.scheduledFor || !b.scheduledFor) return 0;
      return a.scheduledFor.getTime() - b.scheduledFor.getTime();
    });
  
  return scheduled[0] || null;
});

export const upcomingScheduledAdsAtom = atom((get) => {
  const variants = get(adVariantsAtom);
  const now = new Date();

  const scheduled = variants
    .filter((v) => v.status === 'scheduled' && v.scheduledFor && v.scheduledFor > now)
    .sort((a, b) => {
      if (!a.scheduledFor || !b.scheduledFor) return 0;
      return a.scheduledFor.getTime() - b.scheduledFor.getTime();
    });

  // Skip the very next ad since that is handled separately
  return scheduled.slice(1);
});

// Ads matching current context
export const contextMatchedAdsAtom = atom((get) => {
  const variants = get(adVariantsAtom);
  const context = get(currentContextAtom);
  
  return variants.filter((variant) => {
    const triggers = variant.triggers;
    
    let matches = true;
    
    if (triggers.weather && !triggers.weather.includes(context.weather)) {
      matches = false;
    }
    
    if (triggers.timeOfDay && !triggers.timeOfDay.includes(context.timeOfDay)) {
      matches = false;
    }
    
    if (triggers.audience && !triggers.audience.includes(context.audience)) {
      matches = false;
    }
    
    const temperature = triggers.temperature;

    if (temperature?.min !== undefined && context.temperature < temperature.min) {
      matches = false;
    }
    
    if (temperature?.max !== undefined && context.temperature > temperature.max) {
      matches = false;
    }
    
    return matches;
  }).sort((a, b) => b.priority - a.priority);
});

// Top performing ads
export const topPerformingAdsAtom = atom((get) => {
  const variants = get(adVariantsAtom);
  
  return [...variants]
    .sort(
      (a, b) =>
        (b.performance?.conversions ?? 0) - (a.performance?.conversions ?? 0),
    )
    .slice(0, 5);
});

// Device selectors (Raspberry Pi integration)

// Get devices for current storeBrand
export const currentStoreBrandDevicesAtom = atom((get) => {
  const devices = get(devicesAtom);
  const storeBrandId = get(currentStoreBrandIdAtom);
  
  if (!storeBrandId) return devices;
  return devices.filter(d => d.storeBrandId === storeBrandId);
});

// Get devices by location
export const devicesByLocationAtom = atom((get) => {
  const devices = get(devicesAtom);
  const selectedLocation = get(selectedLocationAtom);
  
  if (!selectedLocation) return devices;
  return devices.filter(d => d.locationId === selectedLocation.id);
});

// Get devices with their stats
export type DeviceWithStats = Device & { stats: DeviceStats };

export const devicesWithStatsAtom = atom((get) => {
  const devices = get(currentStoreBrandDevicesAtom);
  const stats = get(deviceStatsAtom);
  
  return devices.map(device => {
    const deviceStats = stats.find(s => s.deviceId === device.id);
    return {
      ...device,
      stats: deviceStats || {
        deviceId: device.id,
        deviceCode: device.deviceId,
        deviceName: device.name,
        currentViewers: 0,
        todayImpressions: 0,
        avgEngagementRate: 0,
        lastEventAt: device.lastHeartbeat,
        lastHeartbeat: device.lastHeartbeat,
      }
    };
  });
});

// Get online devices (heartbeat within last 5 minutes)
export const onlineDevicesAtom = atom((get) => {
  const devices = get(currentStoreBrandDevicesAtom);
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  
  return devices.filter(d => 
    d.isActive && 
    d.lastHeartbeat && 
    new Date(d.lastHeartbeat) > fiveMinutesAgo
  );
});

// Get engagement events for selected device
export const selectedDeviceEventsAtom = atom((get) => {
  const events = get(engagementEventsAtom);
  const device = get(selectedDeviceAtom);
  
  if (!device) return [];
  
  return events
    .filter(e => e.deviceId === device.id)
    .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime());
});

// Get total live viewers across all devices
export const totalLiveViewersAtom = atom((get) => {
  const stats = get(deviceStatsAtom);
  return stats.reduce((sum, s) => sum + s.currentViewers, 0);
});

// Get ad assigned to a specific device
export const getAdForDeviceAtom = (deviceId: string) => atom((get) => {
  const assignments = get(deviceAdAssignmentsAtom);
  const adVariants = get(adVariantsAtom);
  
  const activeAssignment = assignments.find(
    a => a.deviceId === deviceId && a.isCurrent
  );
  
  if (!activeAssignment) return null;
  
  return adVariants.find(ad => ad.id === activeAssignment.adVariantId) || null;
});

// Sign face selectors for dual-faced displays

// Get devices at selected location
export const devicesAtLocationAtom = atom((get) => {
  const devices = get(devicesAtom);
  const location = get(selectedLocationAtom);
  
  if (!location) return [];
  return devices.filter(d => d.locationId === location.id);
});

// Get device ads (with face info) for selected location
export const deviceAdsAtLocationAtom = atom((get) => {
  const deviceAds = get(deviceAdAssignmentsAtom);
  const devicesAtLocation = get(devicesAtLocationAtom);
  
  const deviceIds = new Set(devicesAtLocation.map(d => d.id));
  return deviceAds.filter(da => deviceIds.has(da.deviceId) && da.isCurrent);
});

// Transform devices into sign-face structure for display
export interface SignFaceDisplay {
  device: Device;
  leaderAd: AdVariant | null;
  followerAd: AdVariant | null;
}

export const signFacesAtLocationAtom = atom((get) => {
  const devices = get(devicesAtLocationAtom);
  const deviceAds = get(deviceAdsAtLocationAtom);
  const adVariants = get(adVariantsAtom);
  
  return devices.map(device => {
    const leaderAssignment = deviceAds.find(
      da => da.deviceId === device.id && da.face === 'leader'
    );
    const followerAssignment = deviceAds.find(
      da => da.deviceId === device.id && da.face === 'follower'
    );
    
    const leaderAd = leaderAssignment
      ? adVariants.find(ad => ad.id === leaderAssignment.adVariantId) || null
      : null;
    
    const followerAd = followerAssignment
      ? adVariants.find(ad => ad.id === followerAssignment.adVariantId) || null
      : null;
    
    return {
      device,
      leaderAd,
      followerAd,
    } as SignFaceDisplay;
  });
});

// Get ad for specific device and face
export const getAdForDeviceFaceAtom = (deviceId: string, face: 'leader' | 'follower') => atom((get) => {
  const assignments = get(deviceAdAssignmentsAtom);
  const adVariants = get(adVariantsAtom);
  
  const activeAssignment = assignments.find(
    a => a.deviceId === deviceId && a.face === face && a.isCurrent
  );
  
  if (!activeAssignment) return null;
  
  return adVariants.find(ad => ad.id === activeAssignment.adVariantId) || null;
});
