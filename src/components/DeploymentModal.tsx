import { useState } from 'react';
import { X } from 'lucide-react';
import { useAtomValue } from 'jotai';
import { Button } from './ui/button';
import { useSupabaseDeployments } from '../hooks/useSupabaseDeployments';
import { filteredAdVariantsAtom } from '../store/selectors';
import { toast } from 'sonner';

interface DeploymentModalProps {
  locationId: string;
  locationName: string;
  onClose: () => void;
}

export function DeploymentModal({ locationId, locationName, onClose }: DeploymentModalProps) {
  const adVariants = useAtomValue(filteredAdVariantsAtom);
  const { createDeployment } = useSupabaseDeployments();
  const [selectedVariants, setSelectedVariants] = useState<Set<string>>(new Set());
  const [isDeploying, setIsDeploying] = useState(false);

  const publishedVariants = adVariants.filter((v) => v.status === 'published' || v.status === 'live');

  const toggleVariant = (variantId: string) => {
    setSelectedVariants((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(variantId)) {
        newSet.delete(variantId);
      } else {
        newSet.add(variantId);
      }
      return newSet;
    });
  };

  const handleDeploy = async () => {
    if (selectedVariants.size === 0) {
      toast.error('Please select at least one ad variant');
      return;
    }

    setIsDeploying(true);
    try {
      for (const variantId of selectedVariants) {
        await createDeployment({
          locationId,
          adVariantId: variantId,
          undeployedAt: undefined,
          performance: {
            views: 0,
            scans: 0,
            conversions: 0,
            dwellTime: 0,
            lastUpdated: new Date(),
          },
        });
      }
      toast.success(`Deployed ${selectedVariants.size} ad${selectedVariants.size > 1 ? 's' : ''} to ${locationName}`);
      onClose();
    } catch (error) {
      console.error('Error deploying ads:', error);
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-[32px] border border-black/10 bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-black/10 px-8 py-6 flex-shrink-0">
          <div>
            <h2 className="font-display text-2xl font-semibold text-charcoal">Deploy Ads</h2>
            <p className="text-sm text-black/60 mt-1">Select ads to deploy to {locationName}</p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-black/40 transition-colors hover:bg-black/5 hover:text-charcoal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-8 py-6">
          {publishedVariants.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/5">
                <X className="h-8 w-8 text-black/40" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">
                No published ads available
              </h3>
              <p className="mt-2 text-sm text-black/60">
                Create and publish ad variants to deploy them
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {publishedVariants.map((variant) => (
                <button
                  key={variant.id}
                  onClick={() => toggleVariant(variant.id)}
                  className={`group relative overflow-hidden rounded-2xl border-2 transition-all ${
                    selectedVariants.has(variant.id)
                      ? 'border-amber shadow-lg'
                      : 'border-black/10 hover:border-black/20'
                  }`}
                >
                  <div className="aspect-[4/5] bg-gradient-to-br from-black/5 to-black/10">
                    <img
                      src={variant.imageUrl}
                      alt={variant.headline}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src.endsWith('/placeholder.svg')) return;
                        img.src = '/placeholder.svg';
                      }}
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                    <p className="text-xs font-medium text-white truncate">
                      {variant.headline || 'Untitled Variant'}
                    </p>
                  </div>
                  {selectedVariants.has(variant.id) && (
                    <div className="absolute top-2 right-2 rounded-full bg-amber px-2 py-0.5 text-[10px] font-semibold text-white shadow-lg">
                      SELECTED
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-black/10 px-8 py-6 flex gap-3 flex-shrink-0">
          <Button variant="secondary" onClick={onClose} className="flex-1 rounded-full">
            Cancel
          </Button>
          <Button
            onClick={handleDeploy}
            disabled={isDeploying || selectedVariants.size === 0}
            className="flex-1 rounded-full"
          >
            {isDeploying ? 'Deploying...' : `Deploy ${selectedVariants.size > 0 ? `(${selectedVariants.size})` : ''}`}
          </Button>
        </div>
      </div>
    </div>
  );
}
