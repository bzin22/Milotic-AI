import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { Monitor, Plus, Wifi, WifiOff, Eye, Target, CloudSun } from 'lucide-react';
import { signFacesAtLocationAtom, type SignFaceDisplay } from '../store/selectors';
import { selectedLocationAtom, productsAtom, currentLiveAdAtom, currentContextAtom } from '../store/atoms';
import { AdDeploymentModal } from './AdDeploymentModal';
import type { Device, SignFace } from '../types/dashboard';

/**
 * SignFaceManager - Displays digital signs grouped with their dual faces
 * 
 * Shows each device (sign) with both its leader and follower faces,
 * allowing users to deploy different ads to each face independently.
 */
export function SignFaceManager() {
  const signFaces = useAtomValue(signFacesAtLocationAtom);
  const location = useAtomValue(selectedLocationAtom);
  const products = useAtomValue(productsAtom);
  const liveAd = useAtomValue(currentLiveAdAtom);
  const context = useAtomValue(currentContextAtom);
  
  const [deploymentModal, setDeploymentModal] = useState<{
    device: Device;
    face: SignFace;
    currentAdId?: string;
  } | null>(null);

  if (!location) {
    return (
      <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.26em] text-black/40 mb-4">Sign Faces</p>
        <div className="flex flex-col items-center justify-center py-12">
          <Monitor className="h-12 w-12 text-black/20" />
          <p className="mt-4 text-sm text-black/60">
            Select a location to manage signs
          </p>
        </div>
      </div>
    );
  }

  if (signFaces.length === 0) {
    return (
      <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.26em] text-black/40 mb-4">Sign Faces</p>
        <div className="flex flex-col items-center justify-center py-12">
          <Monitor className="h-12 w-12 text-black/20" />
          <p className="mt-4 text-sm text-black/60">
            No signs configured at this location yet
          </p>
        </div>
      </div>
    );
  }

  const isDeviceOnline = (device: Device) => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return device.isActive && device.lastHeartbeat && new Date(device.lastHeartbeat) > fiveMinutesAgo;
  };

  const getProductName = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    return product?.name || 'Unknown Product';
  };

  const openDeploymentModal = (device: Device, face: SignFace, currentAdId?: string) => {
    setDeploymentModal({ device, face, currentAdId });
  };

  return (
    <>
      <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-black/40">Sign Faces</p>
            <h3 className="mt-1 font-display text-lg font-semibold text-charcoal">
              Digital Signs at {location.name}
            </h3>
          </div>
          <span className="flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
            <Monitor className="h-3 w-3" />
            {signFaces.length} {signFaces.length === 1 ? 'Sign' : 'Signs'}
          </span>
        </div>

        {/* Live Preview */}
        {liveAd && (
          <div className="mb-6 rounded-2xl border border-black/10 bg-gradient-to-br from-charcoal via-graphite to-black p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs uppercase tracking-[0.28em] text-white/60">Live now</p>
              <div className="flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1.5">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                <span className="text-xs font-medium text-green-300">Live</span>
              </div>
            </div>

            <div className="grid md:grid-cols-[200px,1fr] gap-4">
              {/* Ad Image */}
              <div className="relative overflow-hidden rounded-xl border border-white/20 bg-black/10 shadow-inner">
                <img
                  src={liveAd.imageUrl}
                  alt={liveAd.headline}
                  className="w-full aspect-[2/3] object-cover"
                />
              </div>

              {/* Ad Details */}
              <div className="space-y-3">
                <div>
                  <h4 className="font-display text-xl font-semibold">
                    {liveAd.headline}
                  </h4>
                  <p className="text-sm text-white/70 mt-1">
                    {liveAd.bodyText}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-xs backdrop-blur">
                    <CloudSun className="h-4 w-4 text-amber" />
                    <span>{context.temperature}°F {context.weather}</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-xs backdrop-blur">
                    <Eye className="h-3 w-3" />
                    {liveAd.performance?.views ?? 0} views
                  </div>
                  <div className="flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-xs backdrop-blur">
                    <Target className="h-3 w-3" />
                    {liveAd.performance?.conversions ?? 0} conversions
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg border border-white/20 bg-white/5 px-3 py-2">
                    <p className="text-white/50">Trigger</p>
                    <p className="font-medium">{liveAd.triggers.weather?.[0] || context.timeOfDay}</p>
                  </div>
                  <div className="rounded-lg border border-white/20 bg-white/5 px-3 py-2">
                    <p className="text-white/50">Audience</p>
                    <p className="font-medium">{liveAd.triggers.audience?.[0] || context.audience}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {signFaces.map(({ device, leaderAd, followerAd }: SignFaceDisplay) => (
            <div
              key={device.id}
              className="rounded-2xl border border-black/10 bg-gradient-to-br from-white to-gray-50/50 p-5"
            >
              {/* Device Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Monitor className="h-5 w-5 text-blue-600" />
                    <h4 className="font-display font-semibold text-charcoal">
                      {device.name}
                    </h4>
                    {isDeviceOnline(device) ? (
                      <Wifi className="h-4 w-4 text-green-600" />
                    ) : (
                      <WifiOff className="h-4 w-4 text-gray-400" />
                    )}
                  </div>
                  {device.description && (
                    <p className="text-sm text-black/60 mt-1">{device.description}</p>
                  )}
                  <p className="text-xs text-black/40 mt-1">{device.deviceId}</p>
                </div>
              </div>

              {/* Dual Faces Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Leader Face */}
                <div className="rounded-xl border border-black/10 bg-white p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-black/40">
                        {device.leaderSideName}
                      </p>
                      <p className="text-xs text-black/50 mt-0.5">Leader Face</p>
                    </div>
                    {leaderAd && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber/20 px-2 py-1 text-xs font-medium text-amber-700">
                        <Eye className="h-3 w-3" />
                        Live
                      </span>
                    )}
                  </div>

                  {leaderAd ? (
                    <div>
                      {leaderAd.imageUrl && (
                        <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-black/5 mb-3">
                          <img
                            src={leaderAd.imageUrl}
                            alt={leaderAd.headline}
                            className="w-full h-full object-cover"
                          />
                          {/* Text Overlay */}
                          <div 
                            className="absolute inset-x-0 bottom-0 p-3"
                            style={{
                              background: `linear-gradient(to top, ${leaderAd.backgroundColor}f0, ${leaderAd.backgroundColor}cc, ${leaderAd.backgroundColor}66, transparent)`
                            }}
                          >
                            <h5 
                              className="font-display text-sm font-semibold line-clamp-2 leading-tight"
                              style={{ color: leaderAd.fontColor }}
                            >
                              {leaderAd.headline}
                            </h5>
                            <p 
                              className="text-xs mt-1 line-clamp-1"
                              style={{ color: leaderAd.fontColor, opacity: 0.85 }}
                            >
                              {leaderAd.bodyText}
                            </p>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-black/60">
                          {getProductName(leaderAd.productId)}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-black/50">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {leaderAd?.performance?.views ?? 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            {leaderAd?.performance?.conversions ?? 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <Plus className="h-8 w-8 text-black/20 mb-2" />
                      <p className="text-xs text-black/40">No ad deployed</p>
                    </div>
                  )}

                  <button
                    onClick={() => openDeploymentModal(device, 'leader', leaderAd?.id)}
                    className="w-full mt-3 rounded-full bg-charcoal hover:bg-charcoal/90 text-white text-sm py-2 font-medium transition"
                  >
                    {leaderAd ? 'Change Ad' : 'Deploy Ad'}
                  </button>
                </div>

                {/* Follower Face */}
                <div className="rounded-xl border border-black/10 bg-white p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-black/40">
                        {device.followerSideName}
                      </p>
                      <p className="text-xs text-black/50 mt-0.5">Follower Face</p>
                    </div>
                    {followerAd && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber/20 px-2 py-1 text-xs font-medium text-amber-700">
                        <Eye className="h-3 w-3" />
                        Live
                      </span>
                    )}
                  </div>

                  {followerAd ? (
                    <div>
                      {followerAd.imageUrl && (
                        <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-black/5 mb-3">
                          <img
                            src={followerAd.imageUrl}
                            alt={followerAd.headline}
                            className="w-full h-full object-cover"
                          />
                          {/* Text Overlay */}
                          <div 
                            className="absolute inset-x-0 bottom-0 p-3"
                            style={{
                              background: `linear-gradient(to top, ${followerAd.backgroundColor}f0, ${followerAd.backgroundColor}cc, ${followerAd.backgroundColor}66, transparent)`
                            }}
                          >
                            <h5 
                              className="font-display text-sm font-semibold line-clamp-2 leading-tight"
                              style={{ color: followerAd.fontColor }}
                            >
                              {followerAd.headline}
                            </h5>
                            <p 
                              className="text-xs mt-1 line-clamp-1"
                              style={{ color: followerAd.fontColor, opacity: 0.85 }}
                            >
                              {followerAd.bodyText}
                            </p>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-black/60">
                          {getProductName(followerAd.productId)}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-black/50">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {followerAd?.performance?.views ?? 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            {followerAd?.performance?.conversions ?? 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <Plus className="h-8 w-8 text-black/20 mb-2" />
                      <p className="text-xs text-black/40">No ad deployed</p>
                    </div>
                  )}

                  <button
                    onClick={() => openDeploymentModal(device, 'follower', followerAd?.id)}
                    className="w-full mt-3 rounded-full bg-charcoal hover:bg-charcoal/90 text-white text-sm py-2 font-medium transition"
                  >
                    {followerAd ? 'Change Ad' : 'Deploy Ad'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deployment Modal */}
      {deploymentModal && (
        <AdDeploymentModal
          isOpen={true}
          onClose={() => setDeploymentModal(null)}
          device={deploymentModal.device}
          face={deploymentModal.face}
          currentAdId={deploymentModal.currentAdId}
        />
      )}
    </>
  );
}
