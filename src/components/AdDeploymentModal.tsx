import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { X, CheckCircle2 } from 'lucide-react';
import { adVariantsAtom, productsAtom } from '../store/atoms';
import { useSignFaces } from '../hooks/useSignFaces';
import type { Device, SignFace } from '../types/dashboard';

interface AdDeploymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  device: Device;
  face: SignFace;
  currentAdId?: string;
}

export function AdDeploymentModal({
  isOpen,
  onClose,
  device,
  face,
  currentAdId,
}: AdDeploymentModalProps) {
  const adVariants = useAtomValue(adVariantsAtom);
  const products = useAtomValue(productsAtom);
  const { deployAdToFace } = useSignFaces();
  
  const [selectedAdId, setSelectedAdId] = useState<string | null>(currentAdId || null);
  const [isDeploying, setIsDeploying] = useState(false);

  if (!isOpen) return null;

  // Filter to show only live and published ads
  const availableAds = adVariants.filter(
    (ad) => ad.status === 'live' || ad.status === 'published'
  );

  const faceName = face === 'leader' ? device.leaderSideName : device.followerSideName;

  const handleDeploy = async () => {
    if (!selectedAdId) return;
    
    setIsDeploying(true);
    try {
      await deployAdToFace(device.id, selectedAdId, face);
      onClose();
    } catch (error) {
      console.error('Failed to deploy ad:', error);
      alert('Failed to deploy ad. Please try again.');
    } finally {
      setIsDeploying(false);
    }
  };

  const getProductName = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    return product?.name || 'Unknown Product';
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-black/10">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-charcoal">
                Deploy Ad to {device.name}
              </h2>
              <p className="mt-1 text-sm text-black/60">
                Select an ad to display on the <span className="font-medium text-charcoal">{faceName}</span> face
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 hover:bg-black/5 transition"
            >
              <X className="h-5 w-5 text-black/60" />
            </button>
          </div>
        </div>

        {/* Ad Selection Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {availableAds.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <p className="text-black/60">No ads available for deployment</p>
              <p className="text-sm text-black/40 mt-2">
                Create and publish ads to deploy them
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {availableAds.map((ad) => {
                const isSelected = ad.id === selectedAdId;
                const isCurrent = ad.id === currentAdId;
                
                return (
                  <button
                    key={ad.id}
                    onClick={() => setSelectedAdId(ad.id)}
                    className={`
                      relative rounded-xl border-2 p-3 text-left transition-all
                      ${isSelected
                        ? 'border-amber bg-amber/5 shadow-lg'
                        : 'border-black/10 hover:border-black/20 hover:shadow-md'
                      }
                    `}
                  >
                    {isCurrent && (
                      <div className="absolute top-2 right-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700">
                          <CheckCircle2 className="h-3 w-3" />
                          Current
                        </span>
                      </div>
                    )}
                    
                    {/* Ad Image */}
                    {ad.imageUrl && (
                      <div className="aspect-video rounded-lg overflow-hidden bg-black/5 mb-2">
                        <img
                          src={ad.imageUrl}
                          alt={ad.headline}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    
                    {/* Ad Info */}
                    <div>
                      <h3 className="font-display font-semibold text-sm text-charcoal line-clamp-1">
                        {ad.headline}
                      </h3>
                      <p className="text-xs text-black/60 line-clamp-1 mt-1">
                        {ad.bodyText}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className="text-[10px] text-black/40 line-clamp-1">
                          {getProductName(ad.productId)}
                        </span>
                        <span
                          className={`
                            text-[10px] px-1.5 py-0.5 rounded-full
                            ${ad.status === 'live'
                              ? 'bg-amber/20 text-amber-700'
                              : 'bg-green-100 text-green-700'
                            }
                          `}
                        >
                          {ad.status}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-black/10 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-full text-black/60 hover:bg-black/5 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleDeploy}
            disabled={!selectedAdId || isDeploying}
            className={`
              px-6 py-2 rounded-full font-medium transition
              ${selectedAdId && !isDeploying
                ? 'bg-amber text-white hover:bg-amber/90'
                : 'bg-black/10 text-black/40 cursor-not-allowed'
              }
            `}
          >
            {isDeploying ? 'Deploying...' : 'Deploy Ad'}
          </button>
        </div>
      </div>
    </div>
  );
}

