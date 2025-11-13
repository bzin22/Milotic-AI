import { useSetAtom } from 'jotai';
import { devicesAtom, deviceAdAssignmentsAtom } from '../store/atoms';
import type { DeviceAdAssignment, SignFace } from '../types/dashboard';

/**
 * Hook for managing sign faces - devices with dual displays (leader/follower faces)
 * 
 * Provides functions to:
 * - Load devices and their ad assignments
 * - Deploy ads to specific faces
 * - Update sign information (name, description, face names)
 * - Remove ads from faces
 */
export function useSignFaces() {
  const setDevices = useSetAtom(devicesAtom);
  const setDeviceAds = useSetAtom(deviceAdAssignmentsAtom);

  /**
   * Load devices for a specific location
   * In a real app, this would fetch from Supabase
   */
  const loadDevices = async (locationId?: string) => {
    try {
      // TODO: Replace with actual Supabase query
      // const { data, error } = await supabase
      //   .from('devices')
      //   .select('*')
      //   .eq('location_id', locationId);
      
      // For now, using mock data loaded from useInitializeMockData
      console.log('Devices loaded from mock data', locationId ?? 'all');
    } catch (error) {
      console.error('Error loading devices:', error);
      throw error;
    }
  };

  /**
   * Load device ad assignments with face info
   */
  const loadDeviceAds = async (locationId?: string) => {
    try {
      // TODO: Replace with actual Supabase query
      // const { data, error } = await supabase
      //   .from('device_ads')
      //   .select('*, devices!inner(*)')
      //   .eq('devices.location_id', locationId)
      //   .eq('is_current', true);
      
      console.log('Device ads loaded from mock data', locationId ?? 'all');
    } catch (error) {
      console.error('Error loading device ads:', error);
      throw error;
    }
  };

  /**
   * Deploy an ad variant to a specific device face
   */
  const deployAdToFace = async (
    deviceId: string,
    adVariantId: string,
    face: SignFace
  ) => {
    try {
      // TODO: Replace with actual Supabase mutation
      // First, mark any existing ad on this device+face as not current
      // const { error: updateError } = await supabase
      //   .from('device_ads')
      //   .update({ is_current: false, undeployed_at: new Date().toISOString() })
      //   .eq('device_id', deviceId)
      //   .eq('face', face)
      //   .eq('is_current', true);
      
      // Then insert the new assignment
      // const { data, error } = await supabase
      //   .from('device_ads')
      //   .insert({
      //     device_id: deviceId,
      //     ad_variant_id: adVariantId,
      //     face,
      //     is_current: true,
      //     deployed_at: new Date().toISOString()
      //   })
      //   .select()
      //   .single();
      
      // For now, update local state
      setDeviceAds((prev) => {
        // Remove old assignment for this device+face
        const filtered = prev.filter(
          (da) => !(da.deviceId === deviceId && da.face === face)
        );
        
        // Add new assignment
        const newAssignment: DeviceAdAssignment = {
          id: `device-ad-${deviceId}-${face}-${Date.now()}`,
          deviceId,
          adVariantId,
          face,
          deployedAt: new Date(),
          undeployedAt: undefined,
          isCurrent: true,
        };
        
        return [...filtered, newAssignment];
      });
      
      console.log(`Deployed ad ${adVariantId} to device ${deviceId} face ${face}`);
    } catch (error) {
      console.error('Error deploying ad to face:', error);
      throw error;
    }
  };

  /**
   * Remove ad from a specific device face
   */
  const undeployAdFromFace = async (deviceId: string, face: SignFace) => {
    try {
      // TODO: Replace with actual Supabase mutation
      // const { error } = await supabase
      //   .from('device_ads')
      //   .update({ is_current: false, undeployed_at: new Date().toISOString() })
      //   .eq('device_id', deviceId)
      //   .eq('face', face)
      //   .eq('is_current', true);
      
      // For now, update local state
      setDeviceAds((prev) =>
        prev.map((da) =>
          da.deviceId === deviceId && da.face === face
            ? { ...da, isCurrent: false, undeployedAt: new Date() }
            : da
        )
      );
      
      console.log(`Undeployed ad from device ${deviceId} face ${face}`);
    } catch (error) {
      console.error('Error undeploying ad from face:', error);
      throw error;
    }
  };

  /**
   * Update sign information (description and face names)
   */
  const updateSignInfo = async (
    deviceId: string,
    updates: {
      description?: string;
      leaderSideName?: string;
      followerSideName?: string;
    }
  ) => {
    try {
      // TODO: Replace with actual Supabase mutation
      // const { error } = await supabase
      //   .from('devices')
      //   .update(updates)
      //   .eq('id', deviceId);
      
      // For now, update local state
      setDevices((prev) =>
        prev.map((device) =>
          device.id === deviceId
            ? { ...device, ...updates }
            : device
        )
      );
      
      console.log(`Updated sign info for device ${deviceId}`, updates);
    } catch (error) {
      console.error('Error updating sign info:', error);
      throw error;
    }
  };

  return {
    loadDevices,
    loadDeviceAds,
    deployAdToFace,
    undeployAdFromFace,
    updateSignInfo,
  };
}
