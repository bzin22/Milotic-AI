import { useAtom, useAtomValue } from 'jotai';
import { useCallback, useEffect } from 'react';
import { devicesAtom, deviceStatsAtom, engagementEventsAtom, supabaseModeAtom } from '@/store/atoms';
import { currentRestaurantIdAtom } from '@/store/selectors';
import type { Device } from '@/types/dashboard';

// Placeholder functions until proper Supabase integration
const fetchDevices = async (_restaurantId: string): Promise<Device[]> => [];
const fetchDeviceStats = async (_restaurantId: string) => [];
const fetchDeviceEvents = async (_deviceId: string) => [];
const registerDeviceAPI = async (device: Partial<Device>): Promise<Device> => device as Device;
const updateDeviceAPI = async (_id: string, device: Partial<Device>): Promise<Device> => device as Device;
const deleteDeviceAPI = async (_id: string) => {};
const assignAdToDeviceAPI = async (_deviceId: string, _adId: string) => {};
const subscribeToDevices = (_restaurantId: string, _callback: (device: Device) => void) => ({ unsubscribe: () => {} });
const subscribeToDeviceEvents = (_deviceId: string, _callback: (event: any) => void) => ({ unsubscribe: () => {} });

const mockDevices: Device[] = [];
const mockDeviceStats: any[] = [];
const mockEngagementEvents: any[] = [];

/**
 * Hook for managing devices with mock/Supabase mode toggle
 */
export function useDevices() {
  const [devices, setDevices] = useAtom(devicesAtom);
  const [stats, setStats] = useAtom(deviceStatsAtom);
  const supabaseMode = useAtomValue(supabaseModeAtom);
  const restaurantId = useAtomValue(currentRestaurantIdAtom);

  /**
   * Load devices from mock or Supabase
   */
  const loadDevices = useCallback(async () => {
    if (!restaurantId) return;

    if (supabaseMode) {
      try {
        const data = await fetchDevices(restaurantId);
        setDevices(data);
      } catch (error) {
        console.error('Failed to load devices:', error);
      }
    } else {
      // Load mock data
      const mockData = mockDevices.filter((d: Device) => d.restaurantId === restaurantId);
      setDevices(mockData);
    }
  }, [restaurantId, supabaseMode, setDevices]);

  /**
   * Load device stats from mock or Supabase
   */
  const loadStats = useCallback(async () => {
    if (!restaurantId) return;

    if (supabaseMode) {
      try {
        const data = await fetchDeviceStats(restaurantId);
        setStats(data);
      } catch (error) {
        console.error('Failed to load device stats:', error);
      }
    } else {
      // Load mock stats
      setStats(mockDeviceStats);
    }
  }, [restaurantId, supabaseMode, setStats]);

  /**
   * Register a new device
   */
  const registerDevice = useCallback(async (device: Partial<Device>) => {
    if (supabaseMode) {
      try {
        const newDevice = await registerDeviceAPI(device);
        setDevices((prev: Device[]) => [...prev, newDevice]);
        return newDevice;
      } catch (error) {
        console.error('Failed to register device:', error);
        throw error;
      }
    } else {
      // Mock registration
      const newDevice: Device = {
        id: `device-${Date.now()}`,
        deviceId: device.deviceId || '',
        name: device.name || '',
        description: device.description,
        leaderSideName: device.leaderSideName || 'Leader Display',
        followerSideName: device.followerSideName || 'Follower Display',
        locationId: device.locationId || '',
        restaurantId: device.restaurantId || '',
        isActive: true,
        lastHeartbeat: new Date(),
        config: device.config || { cameraIndex: 0, targetFps: 5, inputSize: 320 },
        createdAt: new Date()
      };
      setDevices((prev: Device[]) => [...prev, newDevice]);
      return newDevice;
    }
  }, [supabaseMode, setDevices]);

  /**
   * Update a device
   */
  const updateDevice = useCallback(async (deviceId: string, updates: Partial<Device>) => {
    if (supabaseMode) {
      try {
        const updated = await updateDeviceAPI(deviceId, updates);
        setDevices((prev: Device[]) => prev.map((d: Device) => d.id === deviceId ? updated : d));
        return updated;
      } catch (error) {
        console.error('Failed to update device:', error);
        throw error;
      }
    } else {
      // Mock update
      setDevices((prev: Device[]) => prev.map((d: Device) => 
        d.id === deviceId ? { ...d, ...updates } : d
      ));
    }
  }, [supabaseMode, setDevices]);

  /**
   * Delete a device
   */
  const deleteDevice = useCallback(async (deviceId: string) => {
    if (supabaseMode) {
      try {
        await deleteDeviceAPI(deviceId);
        setDevices((prev: Device[]) => prev.filter((d: Device) => d.id !== deviceId));
      } catch (error) {
        console.error('Failed to delete device:', error);
        throw error;
      }
    } else {
      // Mock delete
      setDevices((prev: Device[]) => prev.filter((d: Device) => d.id !== deviceId));
    }
  }, [supabaseMode, setDevices]);

  /**
   * Assign an ad to a device
   */
  const assignAdToDevice = useCallback(async (deviceId: string, adVariantId: string) => {
    if (supabaseMode) {
      try {
        await assignAdToDeviceAPI(deviceId, adVariantId);
        // Update local state
        setDevices((prev: Device[]) => prev.map((d: Device) => 
          d.id === deviceId ? { ...d, currentAdId: adVariantId } : d
        ));
      } catch (error) {
        console.error('Failed to assign ad to device:', error);
        throw error;
      }
    } else {
      // Mock assignment
      setDevices((prev: Device[]) => prev.map((d: Device) => 
        d.id === deviceId ? { ...d, currentAdId: adVariantId } : d
      ));
    }
  }, [supabaseMode, setDevices]);

  /**
   * Subscribe to real-time device updates
   */
  useEffect(() => {
    if (!supabaseMode || !restaurantId) return;

    const channel = subscribeToDevices(restaurantId, (device: Device) => {
      setDevices((prev: Device[]) => {
        const index = prev.findIndex((d: Device) => d.id === device.id);
        if (index >= 0) {
          // Update existing
          const newDevices = [...prev];
          newDevices[index] = device;
          return newDevices;
        } else {
          // Add new
          return [...prev, device];
        }
      });
    });

    return () => {
      channel.unsubscribe();
    };
  }, [supabaseMode, restaurantId, setDevices]);

  return {
    devices,
    stats,
    loadDevices,
    loadStats,
    registerDevice,
    updateDevice,
    deleteDevice,
    assignAdToDevice
  };
}

/**
 * Hook for managing engagement events for a specific device
 */
export function useDeviceEvents(deviceId: string | null) {
  const [events, setEvents] = useAtom(engagementEventsAtom);
  const supabaseMode = useAtomValue(supabaseModeAtom);

  /**
   * Load events for device
   */
  const loadEvents = useCallback(async () => {
    if (!deviceId) return;

    if (supabaseMode) {
      try {
        const data = await fetchDeviceEvents(deviceId);
        setEvents(data);
      } catch (error) {
        console.error('Failed to load device events:', error);
      }
    } else {
      // Load mock events
      const mockData = mockEngagementEvents.filter((e: any) => e.deviceId === deviceId);
      setEvents(mockData);
    }
  }, [deviceId, supabaseMode, setEvents]);

  /**
   * Subscribe to real-time events
   */
  useEffect(() => {
    if (!supabaseMode || !deviceId) return;

    const channel = subscribeToDeviceEvents(deviceId, (event: any) => {
      setEvents((prev: any[]) => [event, ...prev]);
    });

    return () => {
      channel.unsubscribe();
    };
  }, [supabaseMode, deviceId, setEvents]);

  return {
    events,
    loadEvents
  };
}
