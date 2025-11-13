import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAtomValue } from 'jotai';
import { Monitor, Plus, Wifi, WifiOff } from 'lucide-react';
import { devicesAtom } from '@/store/atoms';
import type { Device } from '@/types/dashboard';

// Placeholder type and hook
type DeviceWithStats = Device & { stats: { currentViewers: number; todayImpressions: number; avgEngagementRate: number } };
const useDevices = () => ({
  loadDevices: async () => {},
  loadStats: async () => {},
  deleteDevice: async (_id: string) => {}
});

export default function DeviceManager() {
  const navigate = useNavigate();
  const devices = useAtomValue(devicesAtom);
  const devicesWithStats: DeviceWithStats[] = devices.map((d: Device) => ({
    ...d,
    stats: { currentViewers: 0, todayImpressions: 0, avgEngagementRate: 0 }
  }));
  const { loadDevices, loadStats, deleteDevice } = useDevices();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await loadDevices();
      await loadStats();
      setLoading(false);
    };
    loadData();
  }, [loadDevices, loadStats]);

  const handleDeviceClick = (deviceId: string) => {
    navigate(`/admin/devices/${deviceId}`);
  };

  const handleDelete = async (deviceId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this device?')) {
      await deleteDevice(deviceId);
    }
  };

  const isOnline = (device: DeviceWithStats) => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return device.isActive && device.lastHeartbeat && new Date(device.lastHeartbeat) > fiveMinutesAgo;
  };

  if (loading) {
    return <div className="p-8">Loading devices...</div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Device Manager</h1>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
          onClick={() => navigate('/admin/devices/new')}
        >
          <Plus size={20} />
          Add Device
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {devicesWithStats.map((device: DeviceWithStats) => (
          <div
            key={device.id}
            className="bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition"
            onClick={() => handleDeviceClick(device.id)}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <Monitor className="text-blue-600" size={32} />
                <div>
                  <h3 className="font-bold text-lg">{device.name}</h3>
                  <p className="text-sm text-gray-500">{device.deviceId}</p>
                </div>
              </div>
              {isOnline(device) ? (
                <Wifi className="text-green-600" size={20} />
              ) : (
                <WifiOff className="text-gray-400" size={20} />
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-2xl font-bold text-blue-600">{device.stats.currentViewers}</p>
                <p className="text-xs text-gray-600">Live Viewers</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{device.stats.todayImpressions}</p>
                <p className="text-xs text-gray-600">Today</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{device.stats.avgEngagementRate.toFixed(1)}%</p>
                <p className="text-xs text-gray-600">Engagement</p>
              </div>
            </div>

            <div className="text-xs text-gray-500">
              Last heartbeat: {device.lastHeartbeat ? new Date(device.lastHeartbeat).toLocaleTimeString() : 'Never'}
            </div>

            <button
              onClick={(e) => handleDelete(device.id, e)}
              className="mt-4 w-full bg-red-100 text-red-700 px-3 py-2 rounded hover:bg-red-200 text-sm"
            >
              Delete Device
            </button>
          </div>
        ))}
      </div>

      {devicesWithStats.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Monitor className="mx-auto mb-4" size={64} />
          <p className="text-lg">No devices registered yet</p>
          <p className="text-sm">Add your first Raspberry Pi device to get started</p>
        </div>
      )}
    </div>
  );
}
