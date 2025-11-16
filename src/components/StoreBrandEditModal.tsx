import { useState } from 'react';
import { X } from 'lucide-react';
import type { StoreBrand } from '../types/dashboard';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ColorPicker } from './ColorPicker';

interface StoreBrandEditModalProps {
  storeBrand: StoreBrand | null;
  onSave: (data: Partial<StoreBrand>) => Promise<void>;
  onClose: () => void;
  isNew?: boolean;
}

const TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'America/Anchorage',
  'Pacific/Honolulu',
];

const CURRENCIES = ['USD', 'CAD', 'EUR', 'GBP'];

export function StoreBrandEditModal({
  storeBrand,
  onSave,
  onClose,
  isNew = false,
}: StoreBrandEditModalProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: storeBrand?.name || '',
    brandName: storeBrand?.brandName || '',
    logoUrl: storeBrand?.logoUrl || '',
    ownerId: storeBrand?.ownerId || '',
    isActive: storeBrand?.isActive ?? true,
    settings: storeBrand?.settings || {
      primaryColor: '#0066cc',
      timezone: 'America/New_York',
      currency: 'USD',
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.brandName.trim()) {
      return;
    }

    setIsSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error('Error saving storeBrand:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-charcoal">
            {isNew ? 'Add StoreBrand' : 'Edit StoreBrand'}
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
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Legal Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter legal name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="brandName">Brand Name</Label>
              <Input
                id="brandName"
                value={formData.brandName}
                onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                placeholder="Enter brand name"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="logoUrl">Logo URL</Label>
            <Input
              id="logoUrl"
              value={formData.logoUrl}
              onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
              placeholder="https://example.com/logo.png"
              type="url"
            />
            {formData.logoUrl && (
              <div className="mt-2">
                <img
                  src={formData.logoUrl}
                  alt="Logo preview"
                  className="h-16 w-16 rounded border border-black/10 object-contain"
                />
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-lg border border-black/10 p-4">
            <h3 className="font-semibold text-charcoal">Settings</h3>
            
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="primaryColor">Primary Color</Label>
                <ColorPicker
                  label=""
                  color={formData.settings.primaryColor || '#0066cc'}
                  onChange={(color) =>
                    setFormData({
                      ...formData,
                      settings: { ...formData.settings, primaryColor: color },
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <select
                  id="timezone"
                  value={formData.settings.timezone || 'America/New_York'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      settings: { ...formData.settings, timezone: e.target.value },
                    })
                  }
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <select
                  id="currency"
                  value={formData.settings.currency || 'USD'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      settings: { ...formData.settings, currency: e.target.value },
                    })
                  }
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {CURRENCIES.map((curr) => (
                    <option key={curr} value={curr}>
                      {curr}
                    </option>
                  ))}
                </select>
              </div>
            </div>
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
              disabled={isSaving || !formData.name.trim() || !formData.brandName.trim()}
              className="bg-amber hover:bg-amber/90"
            >
              {isSaving ? 'Saving...' : isNew ? 'Add StoreBrand' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

