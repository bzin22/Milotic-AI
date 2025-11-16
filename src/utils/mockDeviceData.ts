import type { Device, DeviceStats, EngagementEvent } from '../types/dashboard';

// Mock devices for Blue Bottle Coffee
export const mockDevices: Device[] = [
  {
    id: 'device-1',
    deviceId: 'pi5-001',
    name: 'Main Display',
    leaderSideName: 'Leader Face',
    followerSideName: 'Follower Face',
    locationId: 'location-msg',
    storeBrandId: 'bluebottle-01',
    isActive: true,
    lastHeartbeat: new Date(Date.now() - 30 * 1000), // 30 seconds ago
    config: {
      cameraIndex: 0,
      targetFps: 5,
      inputSize: 320
    },
    currentAdId: 'ad-variant-1',
    createdAt: new Date('2025-01-01')
  },
  {
    id: 'device-2',
    deviceId: 'pi5-002',
    name: 'Window Display',
    leaderSideName: 'Leader Face',
    followerSideName: 'Follower Face',
    locationId: 'location-msg',
    storeBrandId: 'bluebottle-01',
    isActive: true,
    lastHeartbeat: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
    config: {
      cameraIndex: 0,
      targetFps: 5,
      inputSize: 320
    },
    currentAdId: 'ad-variant-2',
    createdAt: new Date('2025-01-05')
  },
  {
    id: 'device-3',
    deviceId: 'pi5-003',
    name: 'Entrance Display',
    leaderSideName: 'Leader Face',
    followerSideName: 'Follower Face',
    locationId: 'location-fidi',
    storeBrandId: 'bluebottle-01',
    isActive: true,
    lastHeartbeat: new Date(Date.now() - 45 * 1000), // 45 seconds ago
    config: {
      cameraIndex: 0,
      targetFps: 5,
      inputSize: 320
    },
    currentAdId: 'ad-variant-3',
    createdAt: new Date('2025-01-10')
  },
  {
    id: 'device-4',
    deviceId: 'pi5-004',
    name: 'Counter Display',
    leaderSideName: 'Leader Face',
    followerSideName: 'Follower Face',
    locationId: 'location-chelsea',
    storeBrandId: 'bluebottle-01',
    isActive: false,
    lastHeartbeat: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago (offline)
    config: {
      cameraIndex: 0,
      targetFps: 5,
      inputSize: 320
    },
    createdAt: new Date('2025-01-15')
  }
];

// Mock device stats
export const mockDeviceStats: DeviceStats[] = [
  {
    deviceId: 'device-1',
    deviceCode: 'pi5-001',
    deviceName: 'Main Counter Display',
    currentViewers: 3,
    todayImpressions: 245,
    avgEngagementRate: 34.2,
    lastEventAt: new Date(Date.now() - 15 * 1000),
    lastHeartbeat: new Date(Date.now() - 30 * 1000),
  },
  {
    deviceId: 'device-2',
    deviceCode: 'pi5-002',
    deviceName: 'Window Display',
    currentViewers: 1,
    todayImpressions: 189,
    avgEngagementRate: 28.5,
    lastEventAt: new Date(Date.now() - 90 * 1000),
    lastHeartbeat: new Date(Date.now() - 2 * 60 * 1000),
  },
  {
    deviceId: 'device-3',
    deviceCode: 'pi5-003',
    deviceName: 'Entrance Display',
    currentViewers: 5,
    todayImpressions: 312,
    avgEngagementRate: 41.8,
    lastEventAt: new Date(Date.now() - 20 * 1000),
    lastHeartbeat: new Date(Date.now() - 45 * 1000),
  },
  {
    deviceId: 'device-4',
    deviceCode: 'pi5-004',
    deviceName: 'Order Kiosk',
    currentViewers: 0,
    todayImpressions: 0,
    avgEngagementRate: 0,
    lastEventAt: new Date(Date.now() - 30 * 60 * 1000),
    lastHeartbeat: new Date(Date.now() - 10 * 60 * 1000),
  }
];

// Mock engagement events (recent 50)
export const mockEngagementEvents: EngagementEvent[] = [
  {
    id: 'event-1',
    deviceId: 'device-1',
    adVariantId: 'ad-variant-1',
    eventType: 'gaze_event',
    personCount: 3,
    lookingCount: 2,
    sessionId: 'session-1',
    recordedAt: new Date(Date.now() - 15 * 1000),
    createdAt: new Date(Date.now() - 15 * 1000)
  },
  {
    id: 'event-2',
    deviceId: 'device-3',
    adVariantId: 'ad-variant-3',
    eventType: 'impression_start',
    personCount: 2,
    lookingCount: 1,
    sessionId: 'session-2',
    recordedAt: new Date(Date.now() - 1 * 60 * 1000),
    createdAt: new Date(Date.now() - 1 * 60 * 1000)
  },
  {
    id: 'event-3',
    deviceId: 'device-1',
    adVariantId: 'ad-variant-1',
    eventType: 'impression_end',
    personCount: 1,
    lookingCount: 1,
    durationMs: 8500,
    sessionId: 'session-3',
    recordedAt: new Date(Date.now() - 2 * 60 * 1000),
    createdAt: new Date(Date.now() - 2 * 60 * 1000)
  },
  {
    id: 'event-4',
    deviceId: 'device-2',
    adVariantId: 'ad-variant-2',
    eventType: 'heartbeat',
    personCount: 1,
    lookingCount: 0,
    sessionId: 'session-4',
    recordedAt: new Date(Date.now() - 3 * 60 * 1000),
    createdAt: new Date(Date.now() - 3 * 60 * 1000)
  },
  {
    id: 'event-5',
    deviceId: 'device-3',
    adVariantId: 'ad-variant-3',
    eventType: 'gaze_event',
    personCount: 5,
    lookingCount: 3,
    sessionId: 'session-5',
    recordedAt: new Date(Date.now() - 4 * 60 * 1000),
    createdAt: new Date(Date.now() - 4 * 60 * 1000)
  }
];

// Helper function to generate more events for demo
export function generateMockEvents(deviceId: string, count: number): EngagementEvent[] {
  const events: EngagementEvent[] = [];
  const eventTypes: EngagementEvent['eventType'][] = ['impression_start', 'impression_end', 'gaze_event', 'heartbeat'];
  
  for (let i = 0; i < count; i++) {
    const minutesAgo = i * 10; // Events every 10 minutes
    const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    
    events.push({
      id: `event-${deviceId}-${i}`,
      deviceId,
      adVariantId: `ad-variant-${Math.floor(Math.random() * 3) + 1}`,
      eventType,
      personCount: Math.floor(Math.random() * 5) + 1,
      lookingCount: Math.floor(Math.random() * 3),
      durationMs: eventType === 'impression_end' ? Math.floor(Math.random() * 15000) + 3000 : undefined,
      sessionId: `session-${i}`,
      recordedAt: new Date(Date.now() - minutesAgo * 60 * 1000),
      createdAt: new Date(Date.now() - minutesAgo * 60 * 1000)
    });
  }
  
  return events;
}

