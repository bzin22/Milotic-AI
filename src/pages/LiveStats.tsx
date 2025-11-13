import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';
import { Activity, Eye, Users } from 'lucide-react';
import { devicesAtom } from '@/store/atoms';
import type { Device } from '@/types/dashboard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Placeholder types and hook
type DeviceWithStats = Device & { stats: { currentViewers: number; todayImpressions: number; avgEngagementRate: number } };
const useDevices = () => ({
  loadDevices: async () => {},
  loadStats: async () => {}
});

export default function LiveStats() {
  const devices = useAtomValue(devicesAtom);
  const devicesWithStats: DeviceWithStats[] = devices.map((d: Device) => ({
    ...d,
    stats: { currentViewers: 0, todayImpressions: 0, avgEngagementRate: 0 }
  }));
  const totalViewers = devicesWithStats.reduce((sum, d) => sum + d.stats.currentViewers, 0);
  const { loadDevices, loadStats } = useDevices();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await loadDevices();
      await loadStats();
      setLoading(false);
    };
    loadData();

    // Refresh stats every 5 seconds
    const interval = setInterval(() => {
      loadStats();
    }, 5000);

    return () => clearInterval(interval);
  }, [loadDevices, loadStats]);

  // Mock chart data
  const chartData = [
    { time: '12:00', impressions: 45, engagement: 32 },
    { time: '13:00', impressions: 67, engagement: 41 },
    { time: '14:00', impressions: 54, engagement: 38 },
    { time: '15:00', impressions: 78, engagement: 52 },
    { time: '16:00', impressions: 92, engagement: 61 },
    { time: '17:00', impressions: 103, engagement: 74 },
  ];

  const totalImpressions = devicesWithStats.reduce((sum, d) => sum + d.stats.todayImpressions, 0);
  const avgEngagement = devicesWithStats.length > 0
    ? devicesWithStats.reduce((sum, d) => sum + d.stats.avgEngagementRate, 0) / devicesWithStats.length
    : 0;

  if (loading) {
    return <div className="p-8">Loading live stats...</div>;
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Live Stats</h1>
        <p className="text-gray-600">Real-time engagement metrics across all devices</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <Eye className="text-green-600" size={32} />
            </div>
            <div>
              <p className="text-3xl font-bold text-green-600">{totalViewers}</p>
              <p className="text-gray-600">Live Viewers</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Users className="text-blue-600" size={32} />
            </div>
            <div>
              <p className="text-3xl font-bold text-blue-600">{totalImpressions}</p>
              <p className="text-gray-600">Today's Impressions</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Activity className="text-purple-600" size={32} />
            </div>
            <div>
              <p className="text-3xl font-bold text-purple-600">{avgEngagement.toFixed(1)}%</p>
              <p className="text-gray-600">Avg Engagement</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Engagement Over Time</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="impressions" stroke="#3b82f6" strokeWidth={2} />
            <Line type="monotone" dataKey="engagement" stroke="#8b5cf6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Device Grid */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Live Device Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {devicesWithStats.map((device: DeviceWithStats) => (
            <div key={device.id} className="border rounded-lg p-4">
              <h3 className="font-bold mb-2">{device.name}</h3>
              <div className="space-y-1 text-sm">
                <p className="flex justify-between">
                  <span className="text-gray-600">Viewers:</span>
                  <span className="font-bold text-green-600">{device.stats.currentViewers}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600">Impressions:</span>
                  <span className="font-bold">{device.stats.todayImpressions}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600">Engagement:</span>
                  <span className="font-bold">{device.stats.avgEngagementRate.toFixed(1)}%</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

