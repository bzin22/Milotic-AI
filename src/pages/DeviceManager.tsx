import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { Monitor, Wifi, WifiOff, MapPin, Trash2, Play, StopCircle, Search } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { DeploymentModal } from '../components/DeploymentModal';
import { useInitializeLocationData } from '../hooks/useInitializeLocationData';
import { useSupabaseDeployments } from '../hooks/useSupabaseDeployments';
import { devicesAtom, allLocationsAtom } from '../store/atoms';
import type { Device } from '../types/dashboard';
import { toast } from 'sonner';

export default function DeviceManager() {
  useInitializeLocationData();
  
  const devices = useAtomValue(devicesAtom);
  const locations = useAtomValue(allLocationsAtom);
  const { deployments, undeployDeployment } = useSupabaseDeployments();
  
  const [deployModalDevice, setDeployModalDevice] = useState<Device | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'offline'>('all');

  const isOnline = (device: Device): boolean => {
    if (!device.isActive || !device.lastHeartbeat) return false;
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return new Date(device.lastHeartbeat) > fiveMinutesAgo;
  };

  const getLocationName = (locationId: string): string => {
    return locations.find((l) => l.id === locationId)?.name || 'Unknown Location';
  };

  const getActiveDeploymentsForDevice = (device: Device) => {
    return deployments.filter((d) => d.locationId === device.locationId && d.isActive);
  };

  const handleUndeploy = async (deploymentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to undeploy this ad?')) {
      return;
    }
    
    try {
      await undeployDeployment(deploymentId);
    } catch (error) {
      console.error('Error undeploying ad:', error);
    }
  };

  const handleDeploy = (device: Device) => {
    setDeployModalDevice(device);
  };

  const filteredDevices = devices.filter((device) => {
    const matchesSearch = search === '' ||
      device.name.toLowerCase().includes(search.toLowerCase()) ||
      device.deviceId.toLowerCase().includes(search.toLowerCase());
    
    const deviceOnline = isOnline(device);
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'online' && deviceOnline) ||
      (statusFilter === 'offline' && !deviceOnline);
    
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout 
      title="Device Manager" 
      subtitle="Manage Raspberry Pi devices and their deployments"
      showAutoMode={false}
    >
      <div className="p-8 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 flex flex-col sm:flex-row gap-3 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-black/40" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search devices..."
                className="w-full rounded-full border border-black/10 bg-white/80 py-3 pl-11 pr-4 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20"
              />
            </div>
            <div className="flex items-center gap-2 rounded-full border border-black/10 bg-white/80 p-1">
              {(['all', 'online', 'offline'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                    statusFilter === status
                      ? 'bg-charcoal text-white'
                      : 'text-black/60 hover:text-charcoal'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-sm text-black/60">
          Showing {filteredDevices.length} of {devices.length} device{devices.length !== 1 ? 's' : ''}
        </p>

        {filteredDevices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
              <Monitor className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">
              {devices.length === 0 ? 'No devices registered yet' : 'No devices found'}
            </h3>
            <p className="mt-2 text-sm text-black/60">
              {devices.length === 0 ? 'Add your first Raspberry Pi device to get started' : 'Try adjusting your filters'}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredDevices.map((device) => {
              const online = isOnline(device);
              const activeDeployments = getActiveDeploymentsForDevice(device);
              
              return (
                <div
                  key={device.id}
                  className="group relative overflow-hidden rounded-2xl border-2 border-black/10 bg-white shadow-sm transition-all hover:shadow-lg hover:border-amber/50"
                >
                  {/* Header */}
                  <div className="border-b border-black/10 bg-gradient-to-br from-blue-50 to-blue-25 p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                          <Monitor className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-display text-lg font-semibold text-charcoal">
                            {device.name}
                          </h3>
                          <p className="text-xs text-black/60">{device.deviceId}</p>
                        </div>
                      </div>
                      {online ? (
                        <Wifi className="h-5 w-5 text-green-600" />
                      ) : (
                        <WifiOff className="h-5 w-5 text-gray-400" />
                      )}
                    </div>
                    
                    {/* Status */}
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                          online
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {online ? 'Online' : 'Offline'}
                      </span>
                      {device.lastHeartbeat && (
                        <span className="text-xs text-black/60">
                          {new Date(device.lastHeartbeat).toLocaleTimeString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    {/* Location */}
                    <div className="mb-4">
                      <div className="flex items-center gap-2 text-sm text-black/60 mb-2">
                        <MapPin className="h-4 w-4" />
                        <span>{getLocationName(device.locationId)}</span>
                      </div>
                      {device.description && (
                        <p className="text-sm text-black/70">{device.description}</p>
                      )}
                    </div>

                    {/* Display Sides */}
                    <div className="mb-4 rounded-lg bg-black/5 p-3 space-y-1">
                      <div className="text-xs text-black/60">
                        <span className="font-medium">Leader:</span> {device.leaderSideName}
                      </div>
                      <div className="text-xs text-black/60">
                        <span className="font-medium">Follower:</span> {device.followerSideName}
                      </div>
                    </div>

                    {/* Active Deployments */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium text-charcoal">
                          Active Deployments ({activeDeployments.length})
                        </h4>
                      </div>
                      {activeDeployments.length === 0 ? (
                        <p className="text-xs text-black/60 italic">No active deployments</p>
                      ) : (
                        <div className="space-y-2">
                          {activeDeployments.slice(0, 3).map((deployment) => (
                            <div
                              key={deployment.id}
                              className="flex items-center justify-between rounded-lg bg-amber/10 px-3 py-2"
                            >
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-charcoal truncate">
                                  Ad Variant
                                </p>
                                <p className="text-xs text-black/60">
                                  {deployment.performance?.impressions || 0} impressions
                                </p>
                              </div>
                              <button
                                onClick={(e) => handleUndeploy(deployment.id, e)}
                                className="flex items-center justify-center rounded-lg bg-red-100 p-1.5 text-red-600 transition-all hover:bg-red-200"
                                title="Undeploy"
                              >
                                <StopCircle className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                          {activeDeployments.length > 3 && (
                            <p className="text-xs text-black/60 text-center">
                              +{activeDeployments.length - 3} more
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDeploy(device)}
                        className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-amber to-amber/80 px-4 py-2 text-sm font-medium text-white transition-all hover:scale-105"
                      >
                        <Play className="h-3 w-3" />
                        Deploy Ads
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {deployModalDevice && (
        <DeploymentModal
          locationId={deployModalDevice.locationId}
          locationName={getLocationName(deployModalDevice.locationId)}
          onClose={() => setDeployModalDevice(null)}
        />
      )}
    </DashboardLayout>
  );
}
