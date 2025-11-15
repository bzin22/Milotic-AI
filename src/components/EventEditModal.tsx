import { useState } from 'react';
import { X, Calendar, MapPin } from 'lucide-react';
import type { NearbyEvent } from '../types/dashboard';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface EventEditModalProps {
  event: NearbyEvent | null;
  onSave: (data: Omit<NearbyEvent, 'id'>) => Promise<void>;
  onClose: () => void;
  isNew?: boolean;
}

const EVENT_TYPES = [
  'market-day',
  'concert',
  'sports',
  'conference',
  'festival',
  'food-truck',
  'farmers-market',
  'art-show',
  'parade',
  'other',
];

const EVENT_SOURCES: Array<'manual' | 'ticketmaster' | 'eventbrite' | 'other'> = [
  'manual',
  'ticketmaster',
  'eventbrite',
  'other',
];

export function EventEditModal({ event, onSave, onClose, isNew = false }: EventEditModalProps) {
  const [isSaving, setIsSaving] = useState(false);
  
  const now = new Date();
  const defaultStart = new Date(now.getTime() + 24 * 60 * 60 * 1000); // Tomorrow
  const defaultEnd = new Date(defaultStart.getTime() + 3 * 60 * 60 * 1000); // +3 hours

  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    type: string;
    venue: string;
    startsAt: Date;
    endsAt?: Date;
    location: { lat: number; lng: number };
    distanceMiles?: number;
    source: 'manual' | 'ticketmaster' | 'eventbrite' | 'other';
  }>({
    title: event?.title || '',
    description: event?.description || '',
    type: event?.type || 'other',
    venue: event?.venue || '',
    startsAt: event?.startsAt || defaultStart,
    endsAt: event?.endsAt || defaultEnd,
    location: event?.location || { lat: 40.7128, lng: -74.0060 },
    distanceMiles: event?.distanceMiles,
    source: event?.source || 'manual',
  });

  const formatDateTimeLocal = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.venue.trim()) {
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        ...formData,
        type: formData.type as any, // Type validated by select options
        startsAt: formData.startsAt,
        endsAt: formData.endsAt,
      });
      onClose();
    } catch (error) {
      console.error('Error saving event:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-charcoal">
            {isNew ? 'Add Event' : 'Edit Event'}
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
            <Label htmlFor="title">Event Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Union Square Greenmarket"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the event"
              className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Event Type</Label>
              <select
                id="type"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="venue">Venue</Label>
              <Input
                id="venue"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                placeholder="e.g., Union Square"
                required
              />
            </div>
          </div>

          <div className="space-y-4 rounded-lg border border-black/10 p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-charcoal/60" />
              <h3 className="font-semibold text-charcoal">Date & Time</h3>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="startsAt">Starts At</Label>
                <input
                  type="datetime-local"
                  id="startsAt"
                  value={formatDateTimeLocal(formData.startsAt)}
                  onChange={(e) =>
                    setFormData({ ...formData, startsAt: new Date(e.target.value) })
                  }
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endsAt">Ends At</Label>
                <input
                  type="datetime-local"
                  id="endsAt"
                  value={formData.endsAt ? formatDateTimeLocal(formData.endsAt) : ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      endsAt: e.target.value ? new Date(e.target.value) : undefined,
                    })
                  }
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-lg border border-black/10 p-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-charcoal/60" />
              <h3 className="font-semibold text-charcoal">Location</h3>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="lat">Latitude</Label>
                <Input
                  id="lat"
                  type="number"
                  step="any"
                  value={formData.location.lat}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      location: { ...formData.location, lat: parseFloat(e.target.value) },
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
                  value={formData.location.lng}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      location: { ...formData.location, lng: parseFloat(e.target.value) },
                    })
                  }
                  placeholder="-74.0060"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="distanceMiles">Distance (miles)</Label>
              <Input
                id="distanceMiles"
                type="number"
                step="0.1"
                value={formData.distanceMiles || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    distanceMiles: e.target.value ? parseFloat(e.target.value) : undefined,
                  })
                }
                placeholder="Optional"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="source">Source</Label>
              <select
                id="source"
                value={formData.source}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    source: e.target.value as typeof formData.source,
                  })
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {EVENT_SOURCES.map((source) => (
                  <option key={source} value={source}>
                    {source.charAt(0).toUpperCase() + source.slice(1)}
                  </option>
                ))}
              </select>
            </div>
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
              disabled={isSaving || !formData.title.trim() || !formData.venue.trim()}
              className="bg-amber hover:bg-amber/90"
            >
              {isSaving ? 'Saving...' : isNew ? 'Add Event' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

