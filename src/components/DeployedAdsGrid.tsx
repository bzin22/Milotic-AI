import { useAtomValue } from 'jotai';
import { Target, CheckCircle2, RefreshCw, Monitor } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { deployedAdVariantsAtom, currentLocationDeploymentsAtom, deviceAdsAtLocationAtom, devicesAtLocationAtom } from '../store/selectors';
import { selectedLocationAtom, currentStoreBrandAtom } from '../store/atoms';
import type { SignFace } from '../types/dashboard';
import { PortraitCard } from './PortraitCard';
import { Button } from './ui/button';

/**
 * Display ads currently deployed at the selected location
 * Shows performance metrics and relevance indicators
 */
export function DeployedAdsGrid() {
  const navigate = useNavigate();
  const deployedVariants = useAtomValue(deployedAdVariantsAtom);
  const deployments = useAtomValue(currentLocationDeploymentsAtom);
  const location = useAtomValue(selectedLocationAtom);
  const deviceAds = useAtomValue(deviceAdsAtLocationAtom);
  const devices = useAtomValue(devicesAtLocationAtom);
  const storeBrand = useAtomValue(currentStoreBrandAtom);

  if (!location || deployedVariants.length === 0) {
    return (
      <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.26em] text-black/40 mb-4">Deployed Ads</p>
        <div className="flex flex-col items-center justify-center py-12">
          <Target className="h-12 w-12 text-black/20" />
          <p className="mt-4 text-sm text-black/60">
            No ads deployed at this location yet
          </p>
        </div>
      </div>
    );
  }

  const getDeploymentMetrics = (variantId: string) => {
    const deployment = deployments.find(d => d.adVariantId === variantId);
    return deployment?.performance || { views: 0, scans: 0, conversions: 0, dwellTime: 0, lastUpdated: new Date() };
  };

  interface DeviceFaceInfo {
    deviceName: string;
    faceName: string;
    face: SignFace;
  }

  // Get device and face information for an ad variant
  const getDeviceFaceInfo = (variantId: string): DeviceFaceInfo[] => {
    const assignments = deviceAds.filter(da => da.adVariantId === variantId);
    const info: DeviceFaceInfo[] = [];

    assignments.forEach((assignment) => {
      const device = devices.find(d => d.id === assignment.deviceId);
      if (!device) return;

      const faceName = assignment.face === 'leader' ? device.leaderSideName : device.followerSideName;
      info.push({
        deviceName: device.name,
        faceName,
        face: assignment.face,
      });
    });

    return info;
  };

  return (
    <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-black/40">Deployed Ads</p>
          <h3 className="mt-1 font-display text-lg font-semibold text-charcoal">
            Live at {location.name}
          </h3>
        </div>
        <span className="flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
          <CheckCircle2 className="h-3 w-3" />
          {deployedVariants.length} Active
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {deployedVariants.map((variant) => {
          const metrics = getDeploymentMetrics(variant.id);
          const deviceFaceInfo = getDeviceFaceInfo(variant.id);
          
          // Use variant fonts if set, otherwise fall back to store brand fonts
          const titleFont = variant.titleFont || storeBrand?.settings?.titleFont || 'var(--font-display)';
          const bodyFont = variant.bodyFont || storeBrand?.settings?.bodyFont || 'inherit';

          return (
            <div key={variant.id} className="relative">
              {/* Dynamic colored background for overlay */}
              <style>{`
                #overlay-${variant.id} {
                  background: linear-gradient(to top, ${variant.backgroundColor}f0, ${variant.backgroundColor}cc, ${variant.backgroundColor}66, transparent);
                }
              `}</style>
              
              <PortraitCard
                imageUrl={variant.imageUrl}
                imageAlt={variant.headline}
                topBadge={
                  <span className={`
                    inline-flex items-center gap-1 px-2 py-1 rounded-full border backdrop-blur-sm
                    text-[10px] uppercase tracking-[0.24em] font-medium shadow-md
                    ${variant.status === 'live' 
                      ? 'text-white bg-amber border-amber' 
                      : variant.status === 'published'
                      ? 'text-green-700 bg-green-100/90 border-green-200'
                      : 'text-black/60 bg-white/90 border-black/10'
                    }
                  `}>
                    <div className={`h-1 w-1 rounded-full ${
                      variant.status === 'live' 
                        ? 'bg-white animate-pulse' 
                        : variant.status === 'published'
                        ? 'bg-green-500'
                        : 'bg-black/30'
                    }`} />
                    {variant.status === 'live' ? 'Live now' : variant.status}
                  </span>
                }
                overlayContent={
                  <div id={`overlay-${variant.id}`}>
                    {/* Headline & Product */}
                    <div className="mb-2">
                      <h3 
                        className="font-display text-sm font-semibold line-clamp-2 leading-tight"
                        style={{ 
                          color: variant.fontColor,
                          fontFamily: titleFont
                        }}
                      >
                      {variant.headline}
                      </h3>
                    </div>

                    {/* Body Text */}
                    <p 
                      className="text-[11px] line-clamp-1 leading-relaxed mb-2"
                      style={{ 
                        color: variant.fontColor, 
                        opacity: 0.85,
                        fontFamily: bodyFont
                      }}
                    >
                      {variant.bodyText}
                    </p>
                    
                    {/* Device Face Info */}
                    {deviceFaceInfo.length > 0 && (
                      <div className="mb-2">
                    {deviceFaceInfo.map((info, idx) => (
                          <div 
                            key={idx} 
                            className="flex items-center gap-1 text-[10px] mb-1"
                            style={{ color: variant.fontColor, opacity: 0.8 }}
                          >
                            <Monitor className="h-3 w-3" />
                            <span className="font-medium">{info.deviceName}</span>
                            <span style={{ opacity: 0.6 }}>·</span>
                            <span>{info.faceName}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Metadata Row */}
                    <div className="flex items-center gap-1.5 text-[10px] mb-2">
                      {variant.cta && (
                        <span 
                          className="inline-flex items-center rounded-full backdrop-blur-sm px-1.5 py-0.5"
                          style={{ 
                            backgroundColor: `${variant.fontColor}33`,
                            color: variant.fontColor 
                          }}
                        >
                          {variant.cta}
                          </span>
                        )}
                      {variant.triggers.weather && variant.triggers.weather.slice(0, 1).map((w, i) => (
                        <span 
                          key={i} 
                          className="inline-flex rounded-full backdrop-blur-sm px-1.5 py-0.5"
                          style={{ 
                            backgroundColor: '#3b82f666',
                            color: variant.fontColor
                          }}
                        >
                          {w}
                          </span>
                      ))}
                      {variant.triggers.timeOfDay && variant.triggers.timeOfDay.slice(0, 1).map((t, i) => (
                        <span 
                          key={i} 
                          className="inline-flex rounded-full backdrop-blur-sm px-1.5 py-0.5"
                          style={{ 
                            backgroundColor: '#8b5cf666',
                            color: variant.fontColor
                          }}
                        >
                          {t}
                          </span>
                      ))}
                    </div>

                    {/* Metrics */}
                    <div 
                      className="flex items-center gap-2 text-[10px]"
                      style={{ color: variant.fontColor, opacity: 0.8 }}
                    >
                      <span><span className="font-semibold">{metrics.views}</span> views</span>
                      <span><span className="font-semibold">{metrics.scans}</span> scans</span>
                      <span><span className="font-semibold">{metrics.conversions}</span> conv</span>
                      </div>
                  </div>
                }
                actionButtons={
                  <>
                    {/* Replace Button */}
                    <Button
                      size="sm"
                      onClick={() => navigate('/admin/variants')}
                      className="w-full rounded-full bg-charcoal hover:bg-charcoal/90 text-white h-7 text-[11px] font-medium"
                    >
                      <RefreshCw className="mr-1 h-3 w-3" />
                      Replace
                    </Button>
                  </>
                }
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
