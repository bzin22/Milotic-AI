import { useState } from 'react';
import { X, MapPin } from 'lucide-react';
import type { Location } from '../types/dashboard';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface LocationEditModalProps {
  location: Location | null;
  restaurantId: string;
  onSave: (data: Omit<Location, 'id' | 'createdAt'>) => Promise<void>;
  onClose: () => void;
  isNew?: boolean;
}

export function LocationEditModal({
  location,
  restaurantId,
  onSave,
  onClose,
  isNew = false,
}: LocationEditModalProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    restaurantId: location?.restaurantId || restaurantId,
    name: location?.name || '',
    address: location?.address || '',
    coordinates: location?.coordinates || { lat: 40.7128, lng: -74.0060 },
    displayId: location?.displayId || '',
    isActive: location?.isActive ?? true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.address.trim()) {
      return;
    }

    setIsSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error('Error saving location:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-charcoal">
            {isNew ? 'Add Location' : 'Edit Location'}
          </h2>
          <button
            onClick={onClose}
            disabled={isSaving}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-charcoal transition-all hover:bg-black/10 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Location Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Union Square"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="123 Main St, New York, NY 10001"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="displayId">Display ID</Label>
            <Input
              id="displayId"
              value={formData.displayId}
              onChange={(e) => setFormData({ ...formData, displayId: e.target.value })}
              placeholder="UNION-SQ-01"
            />
            <p className="text-xs text-charcoal/60">
              Unique identifier for this location (e.g., for Raspberry Pi device pairing)
            </p>
          </div>

          <div className="space-y-4 rounded-lg border border-black/10 p-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-charcoal/60" />
              <h3 className="font-semibold text-charcoal">Coordinates</h3>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="lat">Latitude</Label>
                <Input
                  id="lat"
                  type="number"
                  step="any"
                  value={formData.coordinates.lat}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      coordinates: { ...formData.coordinates, lat: parseFloat(e.target.value) },
                    })
                  }
                  placeholder="40.7128"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lng">Longitude</Label>
                <Input
                  id="lng"
                  type="number"
                  step="any"
                  value={formData.coordinates.lng}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      coordinates: { ...formData.coordinates, lng: parseFloat(e.target.value) },
                    })
                  }
                  placeholder="-74.0060"
                  required
                />
              </div>
            </div>

            <p className="text-xs text-charcoal/60">
              Tip: Use a map service to find exact coordinates for this location
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="isActive" className="cursor-pointer">
              Active
            </Label>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              variant="ghost"
              className="bg-black/5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving || !formData.name.trim() || !formData.address.trim()}
              className="bg-amber hover:bg-amber/90"
            >
              {isSaving ? 'Saving...' : isNew ? 'Add Location' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

