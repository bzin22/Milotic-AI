import { useAtom, useAtomValue } from 'jotai';
import { useCallback, useEffect } from 'react';
import { devicesAtom, deviceStatsAtom, engagementEventsAtom } from '@/store/atoms';
import { currentStoreBrandIdAtom } from '@/store/selectors';
import type { Device } from '@/types/dashboard';

// Placeholder functions until proper Supabase integration
const fetchDevices = async (_storeBrandId: string): Promise<Device[]> => [];
const fetchDeviceStats = async (_storeBrandId: string) => [];
const fetchDeviceEvents = async (_deviceId: string) => [];
const registerDeviceAPI = async (device: Partial<Device>): Promise<Device> => device as Device;
const updateDeviceAPI = async (_id: string, device: Partial<Device>): Promise<Device> => device as Device;
const deleteDeviceAPI = async (_id: string) => {};
const assignAdToDeviceAPI = async (_deviceId: string, _adId: string) => {};
const subscribeToDevices = (_storeBrandId: string, _callback: (device: Device) => void) => ({ unsubscribe: () => {} });
const subscribeToDeviceEvents = (_deviceId: string, _callback: (event: any) => void) => ({ unsubscribe: () => {} });

/**
 * Hook for managing devices (Supabase-only)
 */
export function useDevices() {
  const [devices, setDevices] = useAtom(devicesAtom);
  const [stats, setStats] = useAtom(deviceStatsAtom);
  const storeBrandId = useAtomValue(currentStoreBrandIdAtom);

  /**
   * Load devices from Supabase
   */
  const loadDevices = useCallback(async () => {
    if (!storeBrandId) return;

    try {
      const data = await fetchDevices(storeBrandId);
      setDevices(data);
    } catch (error) {
      console.error('Failed to load devices:', error);
    }
  }, [storeBrandId, setDevices]);

  /**
   * Load device stats from Supabase
   */
  const loadStats = useCallback(async () => {
    if (!storeBrandId) return;

    try {
      const data = await fetchDeviceStats(storeBrandId);
      setStats(data);
    } catch (error) {
      console.error('Failed to load device stats:', error);
    }
  }, [storeBrandId, setStats]);

  /**
   * Register a new device
   */
  const registerDevice = useCallback(async (device: Partial<Device>) => {
    try {
      const newDevice = await registerDeviceAPI(device);
      setDevices((prev: Device[]) => [...prev, newDevice]);
      return newDevice;
    } catch (error) {
      console.error('Failed to register device:', error);
      throw error;
    }
  }, [setDevices]);

  /**
   * Update a device
   */
  const updateDevice = useCallback(async (deviceId: string, updates: Partial<Device>) => {
    try {
      const updated = await updateDeviceAPI(deviceId, updates);
      setDevices((prev: Device[]) => prev.map((d: Device) => d.id === deviceId ? updated : d));
      return updated;
    } catch (error) {
      console.error('Failed to update device:', error);
      throw error;
    }
  }, [setDevices]);

  /**
   * Delete a device
   */
  const deleteDevice = useCallback(async (deviceId: string) => {
    try {
      await deleteDeviceAPI(deviceId);
      setDevices((prev: Device[]) => prev.filter((d: Device) => d.id !== deviceId));
    } catch (error) {
      console.error('Failed to delete device:', error);
      throw error;
    }
  }, [setDevices]);

  /**
   * Assign an ad to a device
   */
  const assignAdToDevice = useCallback(async (deviceId: string, adVariantId: string) => {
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
  }, [setDevices]);

  /**
   * Subscribe to real-time device updates
   */
  useEffect(() => {
    if (!storeBrandId) return;

    const channel = subscribeToDevices(storeBrandId, (device: Device) => {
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
  }, [storeBrandId, setDevices]);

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

  /**
   * Load events for device from Supabase
   */
  const loadEvents = useCallback(async () => {
    if (!deviceId) return;

    try {
      const data = await fetchDeviceEvents(deviceId);
      setEvents(data);
    } catch (error) {
      console.error('Failed to load device events:', error);
    }
  }, [deviceId, setEvents]);

  /**
   * Subscribe to real-time events
   */
  useEffect(() => {
    if (!deviceId) return;

    const channel = subscribeToDeviceEvents(deviceId, (event: any) => {
      setEvents((prev: any[]) => [event, ...prev]);
    });

    return () => {
      channel.unsubscribe();
    };
  }, [deviceId, setEvents]);

  return {
    events,
    loadEvents
  };
}
