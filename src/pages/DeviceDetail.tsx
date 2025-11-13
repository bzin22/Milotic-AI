import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAtomValue } from 'jotai';
import { ArrowLeft, Monitor } from 'lucide-react';
import { devicesAtom } from '@/store/atoms';
import type { Device } from '@/types/dashboard';

// Placeholder hook
const useDeviceEvents = (_deviceId: string | null) => ({
  events: [] as any[],
  loadEvents: async () => {}
});

export default function DeviceDetail() {
  const { deviceId } = useParams<{ deviceId: string }>();
  const navigate = useNavigate();
  const devices = useAtomValue(devicesAtom);
  const device = devices.find((d: Device) => d.id === deviceId);
  const { events, loadEvents } = useDeviceEvents(deviceId || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await loadEvents();
      setLoading(false);
    };
    load();
  }, [loadEvents]);

  if (!device) {
    return (
      <div className="p-8">
        <p>Device not found</p>
        <button onClick={() => navigate('/admin/devices')} className="text-blue-600 mt-4">
          ← Back to Devices
        </button>
      </div>
    );
  }

  return (
    <div className="p-8">
      <button
        onClick={() => navigate('/admin/devices')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft size={20} />
        Back to Devices
      </button>

      {/* Device Info */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="flex items-center gap-4 mb-4">
          <Monitor className="text-blue-600" size={48} />
          <div>
            <h1 className="text-3xl font-bold">{device.name}</h1>
            <p className="text-gray-600">{device.deviceId}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600">Status</p>
            <p className="font-bold">{device.isActive ? 'Active' : 'Inactive'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Last Heartbeat</p>
            <p className="font-bold">
              {device.lastHeartbeat ? new Date(device.lastHeartbeat).toLocaleTimeString() : 'Never'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Target FPS</p>
            <p className="font-bold">{device.config.targetFps}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Input Size</p>
            <p className="font-bold">{device.config.inputSize}px</p>
          </div>
        </div>
      </div>

      {/* Event Log */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Recent Events</h2>
        {loading ? (
          <p className="text-gray-500">Loading events...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Time</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Type</th>
                  <th className="px-4 py-2 text-right text-sm font-medium text-gray-700">People</th>
                  <th className="px-4 py-2 text-right text-sm font-medium text-gray-700">Looking</th>
                  <th className="px-4 py-2 text-right text-sm font-medium text-gray-700">Duration</th>
                </tr>
              </thead>
              <tbody>
                {events.slice(0, 50).map((event: any) => (
                  <tr key={event.id} className="border-t">
                    <td className="px-4 py-2 text-sm">{new Date(event.recordedAt).toLocaleTimeString()}</td>
                    <td className="px-4 py-2 text-sm">{event.eventType}</td>
                    <td className="px-4 py-2 text-sm text-right">{event.personCount}</td>
                    <td className="px-4 py-2 text-sm text-right">{event.lookingCount}</td>
                    <td className="px-4 py-2 text-sm text-right">
                      {event.durationMs ? `${(event.durationMs / 1000).toFixed(1)}s` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {events.length === 0 && (
              <p className="text-center text-gray-500 py-8">No events recorded yet</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

